package main

import (
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"condotel-backend/internal/db"
	"condotel-backend/internal/handlers"
	"condotel-backend/internal/middleware"
	"condotel-backend/internal/store"
)

func corsMiddleware(next http.Handler) http.Handler {
	allowedRaw := strings.TrimSpace(os.Getenv("CORS_ALLOWED_ORIGINS"))
	allowedSet := make(map[string]bool)
	if allowedRaw != "" {
		for _, item := range strings.Split(allowedRaw, ",") {
			trimmed := strings.TrimSpace(item)
			if trimmed != "" {
				allowedSet[trimmed] = true
			}
		}
	}

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if len(allowedSet) == 0 {
			w.Header().Set("Access-Control-Allow-Origin", "*")
		} else if origin != "" && allowedSet[origin] {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Vary", "Origin")
		}
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func main() {
	host := strings.TrimSpace(os.Getenv("HOST"))
	port := strings.TrimSpace(os.Getenv("PORT"))
	if port == "" {
		port = "8081"
	}

	tidbConn, err := db.ConnectTiDB()
	if err != nil {
		log.Printf("WARNING: TiDB connection failed (%v); falling back to in-memory store", err)
	}
	if tidbConn != nil {
		defer tidbConn.Close()
	}

	repo := store.New(tidbConn)
	api := handlers.New(repo)

	mux := http.NewServeMux()

	// Public API
	mux.HandleFunc("GET /api/health", api.Health)
	mux.HandleFunc("GET /api/site-config", api.GetSiteConfig)
	mux.HandleFunc("GET /api/properties", api.ListProperties)
	mux.HandleFunc("GET /api/testimonials", api.ListTestimonials)
	mux.HandleFunc("GET /api/articles", api.ListArticles)
	mux.HandleFunc("POST /api/inquiries", api.CreateInquiry)
	mux.HandleFunc("POST /api/newsletter", api.SubscribeNewsletter)

	// Admin Auth
	mux.HandleFunc("POST /api/admin/login", api.AdminLogin)
	mux.HandleFunc("GET /api/admin/me", middleware.RequireAdmin(repo, api.AdminMe))
	mux.HandleFunc("POST /api/admin/logout", middleware.RequireAdmin(repo, api.AdminLogout))
	mux.HandleFunc("POST /api/admin/password", middleware.RequireAdmin(repo, api.AdminChangePassword))

	// Protected CMS Routes
	mux.HandleFunc("PUT /api/admin/site-config", middleware.RequireAdmin(repo, api.AdminUpdateSiteConfig))
	mux.HandleFunc("POST /api/admin/properties", middleware.RequireAdmin(repo, api.AdminCreateProperty))
	mux.HandleFunc("PUT /api/admin/properties/{id}", middleware.RequireAdmin(repo, api.AdminUpdateProperty))
	mux.HandleFunc("DELETE /api/admin/properties/{id}", middleware.RequireAdmin(repo, api.AdminDeleteProperty))
	mux.HandleFunc("GET /api/admin/inquiries", middleware.RequireAdmin(repo, api.AdminListInquiries))
	mux.HandleFunc("PATCH /api/admin/inquiries/{id}/read", middleware.RequireAdmin(repo, api.AdminToggleInquiryRead))
	mux.HandleFunc("DELETE /api/admin/inquiries/{id}", middleware.RequireAdmin(repo, api.AdminDeleteInquiry))
	mux.HandleFunc("POST /api/admin/articles", middleware.RequireAdmin(repo, api.AdminCreateArticle))
	mux.HandleFunc("DELETE /api/admin/articles/{id}", middleware.RequireAdmin(repo, api.AdminDeleteArticle))
	mux.HandleFunc("POST /api/admin/testimonials", middleware.RequireAdmin(repo, api.AdminCreateTestimonial))
	mux.HandleFunc("DELETE /api/admin/testimonials/{id}", middleware.RequireAdmin(repo, api.AdminDeleteTestimonial))

	// Visual Studio
	mux.HandleFunc("GET /api/studio/page", api.GetPublishedPage)
	mux.HandleFunc("GET /api/media/{id}", api.GetMedia)
	mux.HandleFunc("GET /api/admin/studio/page", middleware.RequireAdmin(repo, api.AdminGetStudioPage))
	mux.HandleFunc("PUT /api/admin/studio/draft", middleware.RequireAdmin(repo, api.AdminSaveDraft))
	mux.HandleFunc("POST /api/admin/studio/publish", middleware.RequireAdmin(repo, api.AdminPublish))
	mux.HandleFunc("GET /api/admin/studio/versions", middleware.RequireAdmin(repo, api.AdminStudioVersions))
	mux.HandleFunc("POST /api/admin/studio/versions/{id}/restore", middleware.RequireAdmin(repo, api.AdminRestoreVersion))
	mux.HandleFunc("POST /api/admin/media", middleware.RequireAdmin(repo, api.AdminUploadMedia))

	addr := host + ":" + port
	srv := &http.Server{
		Addr:              addr,
		Handler:           corsMiddleware(mux),
		ReadHeaderTimeout: 5 * time.Second,
	}

	log.Printf("Condotel CMS Go backend listening on http://%s (db=%s)", addr, repo.DatabaseMode())
	if err := srv.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}
