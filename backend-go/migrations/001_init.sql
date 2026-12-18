-- 001_init.sql
-- TiDB Cloud Starter (MySQL-compatible) schema for Condotel Website & CMS

CREATE TABLE IF NOT EXISTS site_settings (
    id                  INT PRIMARY KEY DEFAULT 1,
    brand_name          VARCHAR(120) NOT NULL DEFAULT 'CONDOTEL',
    hero_title          VARCHAR(255) NOT NULL,
    hero_subtitle_lead  VARCHAR(255) NOT NULL,
    hero_subtitle_rest  VARCHAR(255) NOT NULL,
    hero_cta_label      VARCHAR(120) NOT NULL,
    why_lead_strong     TEXT NOT NULL,
    why_lead_muted      TEXT NOT NULL,
    contact_email       VARCHAR(255) NOT NULL,
    contact_phone       VARCHAR(80) NOT NULL,
    head_office         VARCHAR(255) NOT NULL,
    updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS properties (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    type            VARCHAR(24) NOT NULL,
    title           VARCHAR(255) NOT NULL,
    neighborhood    VARCHAR(255) NOT NULL,
    price_display   VARCHAR(100) NOT NULL,
    price_band      VARCHAR(24) NOT NULL,
    meta            TEXT NOT NULL,
    image_url       TEXT NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_properties_type (type),
    INDEX idx_properties_neighborhood (neighborhood)
);

CREATE TABLE IF NOT EXISTS testimonials (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    author          VARCHAR(120) NOT NULL,
    quote           TEXT NOT NULL,
    rating          INT NOT NULL DEFAULT 5,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS articles (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    published_date  VARCHAR(32) NOT NULL,
    title           VARCHAR(255) NOT NULL,
    excerpt         TEXT NOT NULL,
    image_url       TEXT NOT NULL,
    body_paragraphs JSON NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inquiries (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    topic           VARCHAR(255) NOT NULL,
    full_name       VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL,
    note            TEXT NOT NULL,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_inquiries_created_at (created_at)
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(255) NOT NULL UNIQUE,
    subscribed_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
