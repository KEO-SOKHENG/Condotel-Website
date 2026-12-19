package store

import (
	"database/sql"
	"encoding/json"
	"errors"
	"sync"
	"time"

	"condotel-backend/internal/models"
)

// ErrVersionConflict means the draft changed since the caller last read it.
var ErrVersionConflict = errors.New("the draft was changed somewhere else; reload it")

var ErrNotFound = errors.New("not found")

const maxVersions = 30

// studio holds the in-memory copy used when no database is configured.
type studio struct {
	mu       sync.Mutex
	page     models.StudioPage
	versions []studioSnapshot
	media    map[int]models.Media
	nextID   int
}

type studioSnapshot struct {
	models.StudioVersion
	document json.RawMessage
}

var emptyDoc = json.RawMessage(`{"sectionOrder":[],"nodes":{}}`)

func (s *Store) StudioPage() (models.StudioPage, error) {
	s.studio.mu.Lock()
	defer s.studio.mu.Unlock()
	return s.readPage()
}

func (s *Store) readPage() (models.StudioPage, error) {
	if s.db == nil {
		page := s.studio.page
		if page.Draft == nil {
			page.Draft = emptyDoc
		}
		if page.Published == nil {
			page.Published = emptyDoc
		}
		return page, nil
	}

	var page models.StudioPage
	var draft, published []byte
	err := s.db.QueryRow(
		`SELECT draft_document, published_document, version, published_version FROM studio_pages WHERE page_key = 'home'`,
	).Scan(&draft, &published, &page.Version, &page.PublishedVersion)
	if errors.Is(err, sql.ErrNoRows) {
		return models.StudioPage{Draft: emptyDoc, Published: emptyDoc}, nil
	}
	if err != nil {
		return page, err
	}
	page.Draft, page.Published = draft, published
	return page, nil
}

func (s *Store) writePage(page models.StudioPage) error {
	if s.db == nil {
		s.studio.page = page
		return nil
	}
	_, err := s.db.Exec(
		`INSERT INTO studio_pages (page_key, draft_document, published_document, version, published_version)
		 VALUES ('home', ?, ?, ?, ?)
		 ON DUPLICATE KEY UPDATE draft_document = VALUES(draft_document), published_document = VALUES(published_document),
		 version = VALUES(version), published_version = VALUES(published_version)`,
		string(page.Draft), string(page.Published), page.Version, page.PublishedVersion,
	)
	return err
}

// SaveDraft stores the draft only if the caller saw the latest version.
func (s *Store) SaveDraft(document json.RawMessage, version int) (int, error) {
	s.studio.mu.Lock()
	defer s.studio.mu.Unlock()
	page, err := s.readPage()
	if err != nil {
		return 0, err
	}
	if page.Version != version {
		return 0, ErrVersionConflict
	}
	page.Draft = document
	page.Version++
	return page.Version, s.writePage(page)
}

// Publish copies the draft to the live document and keeps a snapshot of it.
func (s *Store) Publish(version int, author string) (int, error) {
	s.studio.mu.Lock()
	defer s.studio.mu.Unlock()
	page, err := s.readPage()
	if err != nil {
		return 0, err
	}
	if page.Version != version {
		return 0, ErrVersionConflict
	}
	page.Published = page.Draft
	page.PublishedVersion++
	if err := s.writePage(page); err != nil {
		return 0, err
	}

	if s.db == nil {
		s.studio.nextID++
		s.studio.versions = append([]studioSnapshot{{
			StudioVersion: models.StudioVersion{ID: s.studio.nextID, Version: page.PublishedVersion, Author: author, CreatedAt: time.Now().UTC()},
			document:      page.Published,
		}}, s.studio.versions...)
		if len(s.studio.versions) > maxVersions {
			s.studio.versions = s.studio.versions[:maxVersions]
		}
		return page.PublishedVersion, nil
	}
	_, err = s.db.Exec(
		`INSERT INTO studio_versions (version_number, author, document) VALUES (?, ?, ?)`,
		page.PublishedVersion, author, string(page.Published),
	)
	return page.PublishedVersion, err
}

func (s *Store) StudioVersions() ([]models.StudioVersion, error) {
	s.studio.mu.Lock()
	defer s.studio.mu.Unlock()
	items := []models.StudioVersion{}
	if s.db == nil {
		for _, v := range s.studio.versions {
			items = append(items, v.StudioVersion)
		}
		return items, nil
	}
	rows, err := s.db.Query(`SELECT id, version_number, author, created_at FROM studio_versions ORDER BY id DESC LIMIT ?`, maxVersions)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var v models.StudioVersion
		if err := rows.Scan(&v.ID, &v.Version, &v.Author, &v.CreatedAt); err != nil {
			return nil, err
		}
		items = append(items, v)
	}
	return items, rows.Err()
}

// RestoreVersion puts an old snapshot back into the draft. The live page is untouched.
func (s *Store) RestoreVersion(id int) (int, error) {
	s.studio.mu.Lock()
	defer s.studio.mu.Unlock()
	var document []byte
	if s.db == nil {
		for _, v := range s.studio.versions {
			if v.ID == id {
				document = v.document
			}
		}
		if document == nil {
			return 0, ErrNotFound
		}
	} else {
		err := s.db.QueryRow(`SELECT document FROM studio_versions WHERE id = ?`, id).Scan(&document)
		if errors.Is(err, sql.ErrNoRows) {
			return 0, ErrNotFound
		}
		if err != nil {
			return 0, err
		}
	}
	page, err := s.readPage()
	if err != nil {
		return 0, err
	}
	page.Draft = document
	page.Version++
	return page.Version, s.writePage(page)
}

// AddMedia keeps uploads in the database because the host's disk is not permanent.
func (s *Store) AddMedia(m models.Media) (int, error) {
	s.studio.mu.Lock()
	defer s.studio.mu.Unlock()
	if s.db == nil {
		if s.studio.media == nil {
			s.studio.media = map[int]models.Media{}
		}
		if len(s.studio.media) >= 50 {
			return 0, errors.New("no database is configured, so uploads are limited to 50")
		}
		s.studio.nextID++
		s.studio.media[s.studio.nextID] = m
		return s.studio.nextID, nil
	}
	res, err := s.db.Exec(`INSERT INTO studio_media (content_type, data) VALUES (?, ?)`, m.ContentType, m.Data)
	if err != nil {
		return 0, err
	}
	id, err := res.LastInsertId()
	return int(id), err
}

func (s *Store) GetMedia(id int) (models.Media, error) {
	var m models.Media
	if s.db == nil {
		s.studio.mu.Lock()
		defer s.studio.mu.Unlock()
		m, ok := s.studio.media[id]
		if !ok {
			return m, ErrNotFound
		}
		return m, nil
	}
	err := s.db.QueryRow(`SELECT content_type, data FROM studio_media WHERE id = ?`, id).Scan(&m.ContentType, &m.Data)
	if errors.Is(err, sql.ErrNoRows) {
		return m, ErrNotFound
	}
	return m, err
}
