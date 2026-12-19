package db

import (
	"database/sql"
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"

	_ "github.com/go-sql-driver/mysql"
)

// ConnectTiDB connects to TiDB Cloud Starter (MySQL-compatible with mandatory TLS)
// when DB_HOST is set. Returns (nil, nil) in local development when DB_HOST is empty.
func ConnectTiDB() (*sql.DB, error) {
	host := strings.TrimSpace(os.Getenv("DB_HOST"))
	if host == "" {
		return nil, nil
	}

	port := strings.TrimSpace(os.Getenv("DB_PORT"))
	if port == "" {
		port = "4000"
	}
	database := strings.TrimSpace(os.Getenv("DB_DATABASE"))
	if database == "" {
		database = "condotel_cms"
	}
	user := strings.TrimSpace(os.Getenv("DB_USERNAME"))
	pass := os.Getenv("DB_PASSWORD")
	tlsMode := strings.TrimSpace(os.Getenv("DB_TLS_MODE"))
	if tlsMode == "" {
		tlsMode = "true"
	}

	dsn := fmt.Sprintf(
		"%s:%s@tcp(%s:%s)/%s?tls=%s&parseTime=true&charset=utf8mb4&collation=utf8mb4_unicode_ci",
		user, pass, host, port, database, tlsMode,
	)

	conn, err := sql.Open("mysql", dsn)
	if err != nil {
		return nil, fmt.Errorf("open tidb: %w", err)
	}

	maxOpen := envInt("DB_MAX_OPEN_CONNS", 10)
	maxIdle := envInt("DB_MAX_IDLE_CONNS", 5)
	conn.SetMaxOpenConns(maxOpen)
	conn.SetMaxIdleConns(maxIdle)
	conn.SetConnMaxLifetime(3 * time.Minute)
	conn.SetConnMaxIdleTime(1 * time.Minute)

	if err := conn.Ping(); err != nil {
		_ = conn.Close()
		return nil, fmt.Errorf("ping tidb: %w", err)
	}

	if err := RunMigrations(conn); err != nil {
		_ = conn.Close()
		return nil, fmt.Errorf("migrate tidb: %w", err)
	}

	return conn, nil
}

func envInt(key string, fallback int) int {
	if raw := strings.TrimSpace(os.Getenv(key)); raw != "" {
		if n, err := strconv.Atoi(raw); err == nil && n > 0 {
			return n
		}
	}
	return fallback
}

// RunMigrations ensures all TiDB tables exist on startup.
func RunMigrations(conn *sql.DB) error {
	statements := []string{
		`CREATE TABLE IF NOT EXISTS studio_pages (
			page_key VARCHAR(40) PRIMARY KEY,
			draft_document MEDIUMTEXT NOT NULL,
			published_document MEDIUMTEXT NOT NULL,
			version INT NOT NULL,
			published_version INT NOT NULL
		)`,
		`CREATE TABLE IF NOT EXISTS studio_versions (
			id BIGINT AUTO_INCREMENT PRIMARY KEY,
			version_number INT NOT NULL,
			author VARCHAR(255) NOT NULL,
			document MEDIUMTEXT NOT NULL,
			created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS studio_media (
			id BIGINT AUTO_INCREMENT PRIMARY KEY,
			content_type VARCHAR(40) NOT NULL,
			data MEDIUMBLOB NOT NULL,
			created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS site_settings (
			id INT PRIMARY KEY DEFAULT 1,
			brand_name VARCHAR(120) NOT NULL DEFAULT 'CONDOTEL',
			hero_title VARCHAR(255) NOT NULL,
			hero_subtitle_lead VARCHAR(255) NOT NULL,
			hero_subtitle_rest VARCHAR(255) NOT NULL,
			hero_cta_label VARCHAR(120) NOT NULL,
			why_lead_strong TEXT NOT NULL,
			why_lead_muted TEXT NOT NULL,
			contact_email VARCHAR(255) NOT NULL,
			contact_phone VARCHAR(80) NOT NULL,
			head_office VARCHAR(255) NOT NULL,
			updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS properties (
			id BIGINT AUTO_INCREMENT PRIMARY KEY,
			type VARCHAR(24) NOT NULL,
			title VARCHAR(255) NOT NULL,
			neighborhood VARCHAR(255) NOT NULL,
			price_display VARCHAR(100) NOT NULL,
			price_band VARCHAR(24) NOT NULL,
			meta TEXT NOT NULL,
			image_url TEXT NOT NULL,
			created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS testimonials (
			id BIGINT AUTO_INCREMENT PRIMARY KEY,
			author VARCHAR(120) NOT NULL,
			quote TEXT NOT NULL,
			rating INT NOT NULL DEFAULT 5,
			created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS articles (
			id BIGINT AUTO_INCREMENT PRIMARY KEY,
			published_date VARCHAR(32) NOT NULL,
			title VARCHAR(255) NOT NULL,
			excerpt TEXT NOT NULL,
			image_url TEXT NOT NULL,
			body_paragraphs JSON NOT NULL,
			created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS inquiries (
			id BIGINT AUTO_INCREMENT PRIMARY KEY,
			topic VARCHAR(255) NOT NULL,
			full_name VARCHAR(255) NOT NULL,
			email VARCHAR(255) NOT NULL,
			note TEXT NOT NULL,
			is_read BOOLEAN NOT NULL DEFAULT FALSE,
			created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS newsletter_subscribers (
			id BIGINT AUTO_INCREMENT PRIMARY KEY,
			email VARCHAR(255) NOT NULL UNIQUE,
			subscribed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
		)`,
	}

	for _, stmt := range statements {
		if _, err := conn.Exec(stmt); err != nil {
			return err
		}
	}
	return nil
}
