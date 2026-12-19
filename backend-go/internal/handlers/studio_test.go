package handlers

import (
	"encoding/json"
	"errors"
	"testing"

	"condotel-backend/internal/store"
)

func TestCleanDocument(t *testing.T) {
	ok := `{"sectionOrder":["sec.hero"],"nodes":{"hero.title":{"text":"Hi","styles":{"mobile":{"fontSize":"24px"}}}}}`
	if _, err := cleanDocument([]byte(ok)); err != nil {
		t.Fatalf("valid document rejected: %v", err)
	}
	for _, bad := range []string{
		`{"nodes":{"a\"]{}":{}}}`,
		`{"nodes":{"a":{"href":"javascript:alert(1)"}}}`,
		`{"nodes":{"a":{"src":"//evil.example/x.png"}}}`,
		`{"nodes":{"a":{"styles":{"desktop":{"color":"red;}body{display:none"}}}}}`,
		`{"nodes":{"a":{"styles":{"desktop":{"behavior":"x"}}}}}`,
		`{"nodes":{},"extra":1}`,
	} {
		if _, err := cleanDocument([]byte(bad)); err == nil {
			t.Errorf("accepted: %s", bad)
		}
	}
}

func TestDraftPublishRestore(t *testing.T) {
	s := store.New(nil)
	first := json.RawMessage(`{"sectionOrder":[],"nodes":{"a":{"text":"one"}}}`)
	version, err := s.SaveDraft(first, 0)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := s.SaveDraft(first, 0); !errors.Is(err, store.ErrVersionConflict) {
		t.Fatalf("stale save: %v", err)
	}
	page, _ := s.StudioPage()
	if string(page.Published) == string(first) {
		t.Fatal("draft must not be live before publishing")
	}
	if _, err := s.Publish(version, "admin"); err != nil {
		t.Fatal(err)
	}
	next, _ := s.SaveDraft(json.RawMessage(`{"sectionOrder":[],"nodes":{}}`), version)
	versions, _ := s.StudioVersions()
	if len(versions) != 1 {
		t.Fatalf("versions: %d", len(versions))
	}
	if got, err := s.RestoreVersion(versions[0].ID); err != nil || got != next+1 {
		t.Fatalf("restore: %d %v", got, err)
	}
	page, _ = s.StudioPage()
	if string(page.Draft) != string(first) {
		t.Fatalf("draft not restored: %s", page.Draft)
	}
}
