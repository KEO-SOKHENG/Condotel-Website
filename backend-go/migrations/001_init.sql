-- 001_init.sql
-- Initial schema for Condotel Website & CMS (by KEO SOKHENG)

CREATE TABLE IF NOT EXISTS admin_users (
    id              BIGSERIAL PRIMARY KEY,
    email           TEXT NOT NULL UNIQUE,
    full_name       TEXT NOT NULL,
    password_hash   TEXT NOT NULL,
    role            VARCHAR(32) NOT NULL DEFAULT 'Super Admin',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_settings (
    id                  INT PRIMARY KEY DEFAULT 1,
    brand_name          TEXT NOT NULL DEFAULT 'CONDOTEL',
    hero_title          TEXT NOT NULL,
    hero_subtitle_lead  TEXT NOT NULL,
    hero_subtitle_rest  TEXT NOT NULL,
    hero_cta_label      TEXT NOT NULL,
    why_lead_strong     TEXT NOT NULL,
    why_lead_muted      TEXT NOT NULL,
    contact_email       TEXT NOT NULL,
    contact_phone       TEXT NOT NULL,
    head_office         TEXT NOT NULL,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS properties (
    id              BIGSERIAL PRIMARY KEY,
    type            VARCHAR(24) NOT NULL CHECK (type IN ('buy', 'rent', 'condotel')),
    title           TEXT NOT NULL,
    neighborhood    TEXT NOT NULL,
    price_display   TEXT NOT NULL,
    price_band      VARCHAR(24) NOT NULL CHECK (price_band IN ('under2m', 'over2m')),
    meta            TEXT NOT NULL,
    image_url       TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
    id              BIGSERIAL PRIMARY KEY,
    author          VARCHAR(120) NOT NULL,
    quote           TEXT NOT NULL,
    rating          INT NOT NULL DEFAULT 5,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS articles (
    id              BIGSERIAL PRIMARY KEY,
    published_date  DATE NOT NULL,
    title           TEXT NOT NULL,
    excerpt         TEXT NOT NULL,
    image_url       TEXT NOT NULL,
    body_paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inquiries (
    id              BIGSERIAL PRIMARY KEY,
    topic           TEXT NOT NULL,
    full_name       TEXT NOT NULL,
    email           TEXT NOT NULL,
    note            TEXT NOT NULL DEFAULT '',
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id              BIGSERIAL PRIMARY KEY,
    email           TEXT NOT NULL UNIQUE,
    subscribed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_properties_type ON properties (type);
CREATE INDEX IF NOT EXISTS idx_properties_neighborhood ON properties (neighborhood);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries (created_at DESC);
