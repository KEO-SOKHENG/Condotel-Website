package middleware

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"

	"condotel-backend/internal/models"
	"condotel-backend/internal/store"
)

type ctxKey string

const AdminUserKey ctxKey = "adminUser"

func ExtractBearerToken(r *http.Request) string {
	auth := r.Header.Get("Authorization")
	if strings.HasPrefix(auth, "Bearer ") {
		return strings.TrimSpace(strings.TrimPrefix(auth, "Bearer "))
	}
	return ""
}

func RequireAdmin(repo *store.Store, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token := ExtractBearerToken(r)
		user, ok := repo.ValidateToken(token)
		if !ok {
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			w.WriteHeader(http.StatusUnauthorized)
			_ = json.NewEncoder(w).Encode(map[string]string{"error": "unauthorized"})
			return
		}
		ctx := context.WithValue(r.Context(), AdminUserKey, user)
		next.ServeHTTP(w, r.WithContext(ctx))
	}
}

func GetAdminUser(r *http.Request) (models.AdminUser, bool) {
	u, ok := r.Context().Value(AdminUserKey).(models.AdminUser)
	return u, ok
}
