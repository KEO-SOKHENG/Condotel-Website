package handlers

import (
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"log"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"unicode/utf8"

	"condotel-backend/internal/middleware"
	"condotel-backend/internal/models"
	"condotel-backend/internal/store"
)

const (
	maxDocumentBytes = 512 << 10
	maxUploadBytes   = 2 << 20
)

var (
	nodeKeyPattern = regexp.MustCompile(`^[a-z0-9._-]{1,80}$`)
	unsafeStyle    = regexp.MustCompile(`(?i)[;{}<>\\]|url\s*\(|/\*`)
	safeURL        = regexp.MustCompile(`^(https://|mailto:|tel:|#|/($|[^/\\]))`)
	allowedStyles  = map[string]bool{"color": true, "backgroundColor": true, "fontSize": true, "fontWeight": true, "textAlign": true, "lineHeight": true, "letterSpacing": true, "padding": true, "margin": true, "borderRadius": true, "width": true, "height": true, "objectPosition": true, "opacity": true, "translate": true}
	allowedDevices = map[string]bool{"desktop": true, "tablet": true, "mobile": true}
	allowedUploads = map[string]bool{"image/jpeg": true, "image/png": true, "image/webp": true, "image/gif": true}
)

type studioNode struct {
	Text   *string                      `json:"text,omitempty"`
	Src    *string                      `json:"src,omitempty"`
	Alt    *string                      `json:"alt,omitempty"`
	Href   *string                      `json:"href,omitempty"`
	Hidden bool                         `json:"hidden,omitempty"`
	Styles map[string]map[string]string `json:"styles,omitempty"`
}

type studioDoc struct {
	SectionOrder []string              `json:"sectionOrder"`
	Nodes        map[string]studioNode `json:"nodes"`
}

// cleanDocument validates a draft and returns it re-encoded with only known fields.
func cleanDocument(raw []byte) (json.RawMessage, error) {
	var doc studioDoc
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&doc); err != nil {
		return nil, errors.New("invalid document")
	}
	if len(doc.SectionOrder) > 50 || len(doc.Nodes) > 1000 {
		return nil, errors.New("document is too large")
	}
	for _, key := range doc.SectionOrder {
		if !nodeKeyPattern.MatchString(key) {
			return nil, errors.New("invalid section")
		}
	}
	for key, node := range doc.Nodes {
		if !nodeKeyPattern.MatchString(key) {
			return nil, errors.New("invalid element key")
		}
		if node.Text != nil && utf8.RuneCountInString(*node.Text) > 2000 {
			return nil, errors.New("text is too long")
		}
		if node.Alt != nil && utf8.RuneCountInString(*node.Alt) > 300 {
			return nil, errors.New("alternative text is too long")
		}
		for _, url := range []*string{node.Src, node.Href} {
			if url != nil && (len(*url) > 2048 || !safeURL.MatchString(*url)) {
				return nil, errors.New("that address is not allowed")
			}
		}
		for device, style := range node.Styles {
			if !allowedDevices[device] {
				return nil, errors.New("invalid device")
			}
			for prop, value := range style {
				if !allowedStyles[prop] || len(value) > 120 || unsafeStyle.MatchString(value) {
					return nil, errors.New("invalid style value")
				}
			}
		}
	}
	if doc.SectionOrder == nil {
		doc.SectionOrder = []string{}
	}
	if doc.Nodes == nil {
		doc.Nodes = map[string]studioNode{}
	}
	return json.Marshal(doc)
}

func studioError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, store.ErrVersionConflict):
		writeJSON(w, http.StatusConflict, map[string]string{"error": err.Error()})
	case errors.Is(err, store.ErrNotFound):
		writeJSON(w, http.StatusNotFound, map[string]string{"error": err.Error()})
	default:
		log.Printf("studio: %v", err)
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "the server could not complete this"})
	}
}

func (a *API) GetPublishedPage(w http.ResponseWriter, _ *http.Request) {
	page, err := a.Store.StudioPage()
	if err != nil {
		studioError(w, err)
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, http.StatusOK, map[string]any{"document": page.Published})
}

func (a *API) AdminGetStudioPage(w http.ResponseWriter, _ *http.Request) {
	page, err := a.Store.StudioPage()
	if err != nil {
		studioError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, page)
}

func (a *API) AdminSaveDraft(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Document json.RawMessage `json:"document"`
		Version  int             `json:"version"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxDocumentBytes)).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid or oversized request"})
		return
	}
	doc, err := cleanDocument(req.Document)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
		return
	}
	version, err := a.Store.SaveDraft(doc, req.Version)
	if err != nil {
		studioError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]int{"version": version})
}

func (a *API) AdminPublish(w http.ResponseWriter, r *http.Request) {
	var req struct {
		Version int `json:"version"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1024)).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	user, _ := middleware.GetAdminUser(r)
	published, err := a.Store.Publish(req.Version, user.Email)
	if err != nil {
		studioError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]int{"publishedVersion": published})
}

func (a *API) AdminStudioVersions(w http.ResponseWriter, _ *http.Request) {
	items, err := a.Store.StudioVersions()
	if err != nil {
		studioError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items})
}

func (a *API) AdminRestoreVersion(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}
	version, err := a.Store.RestoreVersion(id)
	if err != nil {
		studioError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]int{"version": version})
}

func (a *API) AdminUploadMedia(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maxUploadBytes+64<<10)
	file, _, err := r.FormFile("file")
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "choose an image up to 2 MB"})
		return
	}
	defer file.Close()
	data, err := io.ReadAll(io.LimitReader(file, maxUploadBytes+1))
	if err != nil || len(data) > maxUploadBytes {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "choose an image up to 2 MB"})
		return
	}
	// The type comes from the bytes, never from what the browser claims.
	contentType := strings.Split(http.DetectContentType(data), ";")[0]
	if !allowedUploads[contentType] {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "only JPG, PNG, WebP or GIF images"})
		return
	}
	id, err := a.Store.AddMedia(models.Media{ContentType: contentType, Data: data})
	if err != nil {
		studioError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, map[string]string{"url": "/api/media/" + strconv.Itoa(id)})
}

func (a *API) GetMedia(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.NotFound(w, r)
		return
	}
	media, err := a.Store.GetMedia(id)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Content-Type", media.ContentType)
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Cache-Control", "public, max-age=86400")
	_, _ = w.Write(media.Data)
}
