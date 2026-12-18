package handlers

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"

	"condotel-backend/internal/middleware"
	"condotel-backend/internal/models"
	"condotel-backend/internal/store"
)

type API struct {
	Store *store.Store
}

func New(s *store.Store) *API {
	return &API{Store: s}
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

/* ---------- Public Endpoints ---------- */

func (a *API) Health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"status":   "ok",
		"service":  "condotel-cms-go-backend",
		"database": a.Store.DatabaseMode(),
	})
}

func (a *API) GetSiteConfig(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, a.Store.GetSiteConfig())
}

func (a *API) ListProperties(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	items := a.Store.ListProperties(q.Get("type"), q.Get("q"), q.Get("priceBand"))
	writeJSON(w, http.StatusOK, map[string]any{"items": items})
}

func (a *API) ListTestimonials(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{"items": a.Store.ListTestimonials()})
}

func (a *API) ListArticles(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{"items": a.Store.ListArticles()})
}

func (a *API) CreateInquiry(w http.ResponseWriter, r *http.Request) {
	var req models.InquiryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request body"})
		return
	}
	if strings.TrimSpace(req.FullName) == "" || !strings.Contains(req.Email, "@") {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "name and valid email are required"})
		return
	}
	created := a.Store.AddInquiry(req)
	writeJSON(w, http.StatusCreated, map[string]any{
		"message": "Thank you — a Condotel advisor will reach out within 2 hours.",
		"inquiry": created,
	})
}

func (a *API) SubscribeNewsletter(w http.ResponseWriter, r *http.Request) {
	var req models.NewsletterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request body"})
		return
	}
	if !strings.Contains(req.Email, "@") {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "please enter a valid email address"})
		return
	}
	sub := a.Store.AddSubscriber(req.Email)
	writeJSON(w, http.StatusCreated, map[string]any{
		"message":    "Subscribed. Welcome to the Condotel weekly market briefing.",
		"subscriber": sub,
	})
}

/* ---------- Admin Auth Endpoints ---------- */

func (a *API) AdminLogin(w http.ResponseWriter, r *http.Request) {
	var req models.LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	token, user, err := a.Store.Login(req.Email, req.Password)
	if err != nil {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"token": token,
		"user":  user,
	})
}

func (a *API) AdminMe(w http.ResponseWriter, r *http.Request) {
	user, _ := middleware.GetAdminUser(r)
	writeJSON(w, http.StatusOK, map[string]any{"user": user})
}

func (a *API) AdminLogout(w http.ResponseWriter, r *http.Request) {
	a.Store.Logout(middleware.ExtractBearerToken(r))
	writeJSON(w, http.StatusOK, map[string]string{"status": "logged_out"})
}

func (a *API) AdminChangePassword(w http.ResponseWriter, r *http.Request) {
	var req models.PasswordChangeRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid request"})
		return
	}
	if err := a.Store.ChangePassword(req.CurrentPassword, req.NewPassword); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"message": "Password updated successfully."})
}

/* ---------- Admin CMS CRUD Endpoints ---------- */

func (a *API) AdminUpdateSiteConfig(w http.ResponseWriter, r *http.Request) {
	var cfg models.SiteConfig
	if err := json.NewDecoder(r.Body).Decode(&cfg); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid payload"})
		return
	}
	updated := a.Store.UpdateSiteConfig(cfg)
	writeJSON(w, http.StatusOK, updated)
}

func (a *API) AdminCreateProperty(w http.ResponseWriter, r *http.Request) {
	var p models.Property
	if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid payload"})
		return
	}
	if strings.TrimSpace(p.Title) == "" || strings.TrimSpace(p.Price) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "title and price are required"})
		return
	}
	created := a.Store.CreateProperty(p)
	writeJSON(w, http.StatusCreated, created)
}

func (a *API) AdminUpdateProperty(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}
	var p models.Property
	if err := json.NewDecoder(r.Body).Decode(&p); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid payload"})
		return
	}
	updated, ok := a.Store.UpdateProperty(id, p)
	if !ok {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "property not found"})
		return
	}
	writeJSON(w, http.StatusOK, updated)
}

func (a *API) AdminDeleteProperty(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}
	if !a.Store.DeleteProperty(id) {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "property not found"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "deleted"})
}

func (a *API) AdminListInquiries(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"inquiries":   a.Store.ListInquiries(),
		"subscribers": a.Store.ListSubscribers(),
	})
}

func (a *API) AdminToggleInquiryRead(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}
	var body struct {
		Read bool `json:"read"`
	}
	_ = json.NewDecoder(r.Body).Decode(&body)
	updated, ok := a.Store.MarkInquiryRead(id, body.Read)
	if !ok {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "inquiry not found"})
		return
	}
	writeJSON(w, http.StatusOK, updated)
}

func (a *API) AdminDeleteInquiry(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}
	if !a.Store.DeleteInquiry(id) {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "inquiry not found"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "deleted"})
}

func (a *API) AdminCreateArticle(w http.ResponseWriter, r *http.Request) {
	var art models.Article
	if err := json.NewDecoder(r.Body).Decode(&art); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid payload"})
		return
	}
	if strings.TrimSpace(art.Title) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "title is required"})
		return
	}
	writeJSON(w, http.StatusCreated, a.Store.CreateArticle(art))
}

func (a *API) AdminDeleteArticle(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}
	if !a.Store.DeleteArticle(id) {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "article not found"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "deleted"})
}

func (a *API) AdminCreateTestimonial(w http.ResponseWriter, r *http.Request) {
	var t models.Testimonial
	if err := json.NewDecoder(r.Body).Decode(&t); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid payload"})
		return
	}
	if strings.TrimSpace(t.Author) == "" || strings.TrimSpace(t.Quote) == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "author and quote are required"})
		return
	}
	writeJSON(w, http.StatusCreated, a.Store.CreateTestimonial(t))
}

func (a *API) AdminDeleteTestimonial(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid id"})
		return
	}
	if !a.Store.DeleteTestimonial(id) {
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "testimonial not found"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "deleted"})
}
