package store

import (
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"log"
	"os"
	"strings"
	"sync"
	"time"

	"condotel-backend/internal/models"
)

type Store struct {
	studio       studio
	mu           sync.RWMutex
	db           *sql.DB
	siteConfig   models.SiteConfig
	properties   []models.Property
	testimonials []models.Testimonial
	articles     []models.Article
	inquiries    []models.Inquiry
	subscribers  []models.NewsletterSubscriber
	nextPropID   int
	nextArtID    int
	nextTestID   int
	nextInqID    int

	adminEmails   map[string]bool
	adminPassword string
	adminUser     models.AdminUser
	sessions      map[string]models.AdminUser
}

func New(dbConn *sql.DB) *Store {
	adminEmail := strings.ToLower(strings.TrimSpace(os.Getenv("ADMIN_EMAIL")))
	if adminEmail == "" {
		adminEmail = "www.keo.sokheng123@gmail.com"
	}
	adminPass := os.Getenv("ADMIN_PASSWORD")
	if adminPass == "" {
		adminPass = "Condotel@2026"
	}

	s := &Store{
		db: dbConn,
		siteConfig: models.SiteConfig{
			BrandName:        "CONDOTEL",
			HeroTitle:        "Live Where Design Moves You",
			HeroSubtitleLead: "Architectural condotels. Hospitality precision.",
			HeroSubtitleRest: "A clearer path to own or stay in what’s next.",
			HeroCtaLabel:     "Explore Residences",
			WhyLeadStrong:    "Your life’s evolving. Don’t just stay in a room — own what’s next.",
			WhyLeadMuted:     "Condotel blends hotel-grade hospitality, architectural clarity, and turnkey asset stewardship crafted by KEO SOKHENG.",
			ContactEmail:     "www.keo.sokheng123@gmail.com",
			ContactPhone:     "+855 12 994 996",
			HeadOffice:       "Phnom Penh · New York — Architectural Condotel Collection",
		},
		properties: []models.Property{
			{
				ID:           1,
				Type:         "condotel",
				Title:        "The Mercer Glass Condotel Penthouse",
				Neighborhood: "Chelsea, NY",
				Price:        "$3,450,000",
				PriceBand:    "over2m",
				Meta:         "3 Bed · 3.5 Bath · 2,480 sq ft · Private Terrace",
				Image:        "/images/hero-building.jpg",
			},
			{
				ID:           2,
				Type:         "condotel",
				Title:        "Condotel Residence 42A Waterfront",
				Neighborhood: "Downtown Jersey City, NJ",
				Price:        "$1,420,000",
				PriceBand:    "under2m",
				Meta:         "2 Bed · Full Hotel Services · 7.4% Projected Yield",
				Image:        "/images/blog-1.jpg",
			},
			{
				ID:           3,
				Type:         "condotel",
				Title:        "The Terrace Arch Managed Suite",
				Neighborhood: "Chelsea, NY",
				Price:        "$2,680,000",
				PriceBand:    "over2m",
				Meta:         "2 Bed · Concierge & Spa · Turnkey Managed Asset",
				Image:        "/images/service-management.jpg",
			},
			{
				ID:           4,
				Type:         "buy",
				Title:        "Northside Architectural Loft",
				Neighborhood: "Williamsburg, NY",
				Price:        "$1,890,000",
				PriceBand:    "under2m",
				Meta:         "2 Bed · 2 Bath · 1,620 sq ft · Double-Height Ceilings",
				Image:        "/images/chevron-3.jpg",
			},
			{
				ID:           5,
				Type:         "buy",
				Title:        "Hudson Waterfront Residence",
				Neighborhood: "Hoboken, NJ",
				Price:        "$1,650,000",
				PriceBand:    "under2m",
				Meta:         "3 Bed · 2.5 Bath · 1,940 sq ft · Skyline Views",
				Image:        "/images/why-aerial.jpg",
			},
			{
				ID:           6,
				Type:         "rent",
				Title:        "Sunlit Park-Facing Suite",
				Neighborhood: "Upper West Side, NY",
				Price:        "$7,800 / mo",
				PriceBand:    "over2m",
				Meta:         "2 Bed · 2 Bath · 1,350 sq ft · Doorman & Roof Deck",
				Image:        "/images/chevron-2.jpg",
			},
			{
				ID:           7,
				Type:         "rent",
				Title:        "Modern Limestone Townhouse Duplex",
				Neighborhood: "Astoria, NY",
				Price:        "$4,600 / mo",
				PriceBand:    "under2m",
				Meta:         "2 Bed · 1.5 Bath · 1,180 sq ft · Private Garden",
				Image:        "/images/blog-3.jpg",
			},
			{
				ID:           8,
				Type:         "buy",
				Title:        "Tree-Lined Estate Retreat",
				Neighborhood: "West Hartford, CT",
				Price:        "$1,295,000",
				PriceBand:    "under2m",
				Meta:         "4 Bed · 3.5 Bath · 3,200 sq ft · Landscaped Grounds",
				Image:        "/images/agents-aerial.jpg",
			},
		},
		testimonials: []models.Testimonial{
			{
				ID:     1,
				Author: "NING",
				Quote:  "“My Condotel advisor walked me through every detail and negotiated $70,000 below asking on a penthouse suite I thought was out of reach. For the first time, I felt completely protected and heard.”",
				Rating: 5,
			},
			{
				ID:     2,
				Author: "ANNA N.",
				Quote:  "“We sold our Williamsburg loft in eleven days above ask. Their architectural staging and calm pricing strategy removed all the noise and delivered a seamless closing from day one.”",
				Rating: 5,
			},
			{
				ID:     3,
				Author: "MELISSA",
				Quote:  "“After months of dead-end listings, Condotel matched us with an advisor who actually listened to how we live. Within two weeks we toured an off-market Chelsea residence and knew immediately it was home.”",
				Rating: 5,
			},
			{
				ID:     4,
				Author: "LAUREN K.",
				Quote:  "“Relocating to Hoboken felt overwhelming until we met the Condotel team. They mapped out every commute, neighborhood rhythm, and yield projection with honesty and zero sales pressure.”",
				Rating: 5,
			},
			{
				ID:     5,
				Author: "ANDREW",
				Quote:  "“As an investor acquiring a boutique condotel residence, I needed sharp numbers and real hospitality intuition. Condotel handled financing intros, negotiation, and turnkey management effortlessly.”",
				Rating: 5,
			},
		},
		articles: []models.Article{
			{
				ID:      1,
				Date:    "2026-09-02",
				Title:   "Q3 2026 Condotel Market Report: Clarity in a Shifting Luxury Cycle",
				Excerpt: "Inventory across prime Manhattan and waterfront condotel towers is tightening as buyers focus on turnkey architectural residences.",
				Image:   "/images/blog-1.jpg",
				Paragraphs: []string{
					"Across Manhattan, prime Brooklyn, and the Hudson waterfront, the third quarter of 2026 has rewarded buyers and owners who lead with precision rather than urgency. Well-positioned turnkey condotel residences are moving 24% faster than conventional comparable units.",
					"Cash transactions continue to represent a meaningful share of contracts above $2M, while financed buyers are leaning on flexible jumbo mortgage structures and hyper-local yield data to negotiate cleanly.",
					"At Condotel, our advisors pair real-time hospitality occupancy data with direct architectural curation—giving clients clarity before a residence ever hits public portals.",
				},
			},
			{
				ID:      2,
				Date:    "2026-08-18",
				Title:   "Inside the Quiet Luxury Condotel Boom: Design That Holds Value",
				Excerpt: "Why travertine kitchens, hospitality-grade amenities, and flexible urban residences are outperforming conventional high-rise inventory.",
				Image:   "/images/blog-2.jpg",
				Paragraphs: []string{
					"Modern urban buyers are rethinking ownership. Instead of choosing between a full-time residence and a passive hospitality asset, boutique condotel developments blend architectural restraint—travertine stone, warm oak, serene daylight—with white-glove hotel operations.",
					"Properties with thoughtful floor plans, dedicated concierge management, and strong neighborhood walkability are consistently outperforming conventional high-rise inventory in both resale liquidity and rental yield.",
					"Whether you are acquiring a pied-à-terre in Chelsea or evaluating a managed suite along the waterfront, alignment between design quality and operational discipline protects long-term value.",
				},
			},
			{
				ID:      3,
				Date:    "2026-07-29",
				Title:   "Neighborhood Alignment Guide: Where Modern Owners Are Moving Next",
				Excerpt: "From Hoboken’s waterfront towers to West Hartford’s tree-lined avenues, explore the micro-markets defining this year’s smartest moves.",
				Image:   "/images/blog-3.jpg",
				Paragraphs: []string{
					"Every move starts with a rhythm of life. Williamsburg and Chelsea remain magnets for architectural loft living, while Astoria and the Upper West Side offer enduring community character and transit convenience.",
					"Just across the river, Hoboken, Weehawken, and Downtown Jersey City deliver skyline views and newer condotel construction with effortless urban access.",
					"Our neighborhood specialists live and work in these micro-markets daily—helping you look past headlines to find the residence that truly fits your next chapter.",
				},
			},
		},
		inquiries: []models.Inquiry{
			{
				ID:        1,
				Topic:     "Condotel Investment",
				FullName:  "Sophia Chen",
				Email:     "sophia.chen@example.com",
				Note:      "Interested in the Mercer Glass Condotel Penthouse yield breakdown and viewing schedule.",
				Read:      false,
				CreatedAt: time.Now().UTC().Add(-3 * time.Hour),
			},
			{
				ID:        2,
				Topic:     "Property Management",
				FullName:  "David Kim",
				Email:     "david.kim@example.com",
				Note:      "Looking for turnkey hospitality management for two suites in Jersey City.",
				Read:      false,
				CreatedAt: time.Now().UTC().Add(-26 * time.Hour),
			},
		},
		subscribers: []models.NewsletterSubscriber{
			{
				ID:           1,
				Email:        "investor@condotel.dev",
				SubscribedAt: time.Now().UTC().Add(-48 * time.Hour),
			},
		},
		nextPropID: 9,
		nextArtID:  4,
		nextTestID: 6,
		nextInqID:  3,
		adminEmails: map[string]bool{
			adminEmail:           true,
			"admin@condotel.dev": true,
		},
		adminPassword: adminPass,
		adminUser: models.AdminUser{
			Email: adminEmail,
			Name:  "KEO SOKHENG",
			Role:  "Super Admin",
		},
		sessions: make(map[string]models.AdminUser),
	}

	if s.db != nil {
		s.seedTiDBIfEmpty()
	}

	return s
}

func (s *Store) DatabaseMode() string {
	if s.db != nil {
		return "tidb"
	}
	return "memory"
}

func (s *Store) seedTiDBIfEmpty() {
	var count int
	if err := s.db.QueryRow("SELECT COUNT(*) FROM site_settings").Scan(&count); err == nil && count == 0 {
		cfg := s.siteConfig
		_, _ = s.db.Exec(
			`INSERT INTO site_settings (id, brand_name, hero_title, hero_subtitle_lead, hero_subtitle_rest, hero_cta_label, why_lead_strong, why_lead_muted, contact_email, contact_phone, head_office)
			 VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			cfg.BrandName, cfg.HeroTitle, cfg.HeroSubtitleLead, cfg.HeroSubtitleRest, cfg.HeroCtaLabel,
			cfg.WhyLeadStrong, cfg.WhyLeadMuted, cfg.ContactEmail, cfg.ContactPhone, cfg.HeadOffice,
		)
	}

	if err := s.db.QueryRow("SELECT COUNT(*) FROM properties").Scan(&count); err == nil && count == 0 {
		for _, p := range s.properties {
			_, _ = s.db.Exec(
				`INSERT INTO properties (type, title, neighborhood, price_display, price_band, meta, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)`,
				p.Type, p.Title, p.Neighborhood, p.Price, p.PriceBand, p.Meta, p.Image,
			)
		}
	}

	if err := s.db.QueryRow("SELECT COUNT(*) FROM testimonials").Scan(&count); err == nil && count == 0 {
		for _, t := range s.testimonials {
			_, _ = s.db.Exec(`INSERT INTO testimonials (author, quote, rating) VALUES (?, ?, ?)`, t.Author, t.Quote, t.Rating)
		}
	}

	if err := s.db.QueryRow("SELECT COUNT(*) FROM articles").Scan(&count); err == nil && count == 0 {
		for _, a := range s.articles {
			raw, _ := json.Marshal(a.Paragraphs)
			_, _ = s.db.Exec(
				`INSERT INTO articles (published_date, title, excerpt, image_url, body_paragraphs) VALUES (?, ?, ?, ?, ?)`,
				a.Date, a.Title, a.Excerpt, a.Image, string(raw),
			)
		}
	}
	log.Println("TiDB Cloud Starter store initialized")
}

/* ---------- Auth ---------- */

func generateToken() string {
	b := make([]byte, 24)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}

func (s *Store) Login(email, password string) (string, models.AdminUser, error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	norm := strings.ToLower(strings.TrimSpace(email))
	if !s.adminEmails[norm] || password != s.adminPassword {
		return "", models.AdminUser{}, errors.New("invalid email or password")
	}

	token := generateToken()
	user := s.adminUser
	user.Email = norm
	s.sessions[token] = user
	return token, user, nil
}

func (s *Store) ValidateToken(token string) (models.AdminUser, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	u, ok := s.sessions[token]
	return u, ok
}

func (s *Store) Logout(token string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.sessions, token)
}

func (s *Store) ChangePassword(current, next string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if current != s.adminPassword {
		return errors.New("current password is incorrect")
	}
	if len(strings.TrimSpace(next)) < 8 {
		return errors.New("new password must be at least 8 characters")
	}
	s.adminPassword = next
	return nil
}

/* ---------- Site Config ---------- */

func (s *Store) GetSiteConfig() models.SiteConfig {
	if s.db != nil {
		var cfg models.SiteConfig
		err := s.db.QueryRow(
			`SELECT brand_name, hero_title, hero_subtitle_lead, hero_subtitle_rest, hero_cta_label, why_lead_strong, why_lead_muted, contact_email, contact_phone, head_office
			 FROM site_settings WHERE id = 1`,
		).Scan(
			&cfg.BrandName, &cfg.HeroTitle, &cfg.HeroSubtitleLead, &cfg.HeroSubtitleRest, &cfg.HeroCtaLabel,
			&cfg.WhyLeadStrong, &cfg.WhyLeadMuted, &cfg.ContactEmail, &cfg.ContactPhone, &cfg.HeadOffice,
		)
		if err == nil {
			return cfg
		}
	}
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.siteConfig
}

func (s *Store) UpdateSiteConfig(cfg models.SiteConfig) models.SiteConfig {
	s.mu.Lock()
	defer s.mu.Unlock()
	if strings.TrimSpace(cfg.BrandName) != "" {
		s.siteConfig.BrandName = strings.TrimSpace(cfg.BrandName)
	}
	if strings.TrimSpace(cfg.HeroTitle) != "" {
		s.siteConfig.HeroTitle = strings.TrimSpace(cfg.HeroTitle)
	}
	if strings.TrimSpace(cfg.HeroSubtitleLead) != "" {
		s.siteConfig.HeroSubtitleLead = strings.TrimSpace(cfg.HeroSubtitleLead)
	}
	if strings.TrimSpace(cfg.HeroSubtitleRest) != "" {
		s.siteConfig.HeroSubtitleRest = strings.TrimSpace(cfg.HeroSubtitleRest)
	}
	if strings.TrimSpace(cfg.HeroCtaLabel) != "" {
		s.siteConfig.HeroCtaLabel = strings.TrimSpace(cfg.HeroCtaLabel)
	}
	if strings.TrimSpace(cfg.WhyLeadStrong) != "" {
		s.siteConfig.WhyLeadStrong = strings.TrimSpace(cfg.WhyLeadStrong)
	}
	if strings.TrimSpace(cfg.WhyLeadMuted) != "" {
		s.siteConfig.WhyLeadMuted = strings.TrimSpace(cfg.WhyLeadMuted)
	}
	if strings.TrimSpace(cfg.ContactEmail) != "" {
		s.siteConfig.ContactEmail = strings.TrimSpace(cfg.ContactEmail)
	}
	if strings.TrimSpace(cfg.ContactPhone) != "" {
		s.siteConfig.ContactPhone = strings.TrimSpace(cfg.ContactPhone)
	}
	if strings.TrimSpace(cfg.HeadOffice) != "" {
		s.siteConfig.HeadOffice = strings.TrimSpace(cfg.HeadOffice)
	}

	if s.db != nil {
		c := s.siteConfig
		_, _ = s.db.Exec(
			`UPDATE site_settings SET brand_name=?, hero_title=?, hero_subtitle_lead=?, hero_subtitle_rest=?, hero_cta_label=?, why_lead_strong=?, why_lead_muted=?, contact_email=?, contact_phone=?, head_office=? WHERE id=1`,
			c.BrandName, c.HeroTitle, c.HeroSubtitleLead, c.HeroSubtitleRest, c.HeroCtaLabel,
			c.WhyLeadStrong, c.WhyLeadMuted, c.ContactEmail, c.ContactPhone, c.HeadOffice,
		)
	}
	return s.siteConfig
}

/* ---------- Properties ---------- */

func (s *Store) ListProperties(propType, query, priceBand string) []models.Property {
	q := strings.ToLower(strings.TrimSpace(query))

	if s.db != nil {
		rows, err := s.db.Query(`SELECT id, type, title, neighborhood, price_display, price_band, meta, image_url FROM properties ORDER BY id DESC`)
		if err == nil {
			defer rows.Close()
			out := make([]models.Property, 0)
			for rows.Next() {
				var p models.Property
				if scanErr := rows.Scan(&p.ID, &p.Type, &p.Title, &p.Neighborhood, &p.Price, &p.PriceBand, &p.Meta, &p.Image); scanErr == nil {
					if matchesProperty(p, propType, q, priceBand) {
						out = append(out, p)
					}
				}
			}
			return out
		}
	}

	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]models.Property, 0, len(s.properties))
	for _, p := range s.properties {
		if matchesProperty(p, propType, q, priceBand) {
			out = append(out, p)
		}
	}
	return out
}

func matchesProperty(p models.Property, propType, q, priceBand string) bool {
	if propType != "" && propType != "all" && p.Type != propType {
		return false
	}
	if priceBand != "" && priceBand != "all" && p.PriceBand != priceBand {
		return false
	}
	if q != "" &&
		!strings.Contains(strings.ToLower(p.Title), q) &&
		!strings.Contains(strings.ToLower(p.Neighborhood), q) {
		return false
	}
	return true
}

func (s *Store) CreateProperty(p models.Property) models.Property {
	if p.Image == "" {
		p.Image = "/images/hero-building.jpg"
	}
	if p.PriceBand == "" {
		p.PriceBand = "under2m"
	}
	if s.db != nil {
		res, err := s.db.Exec(
			`INSERT INTO properties (type, title, neighborhood, price_display, price_band, meta, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)`,
			p.Type, p.Title, p.Neighborhood, p.Price, p.PriceBand, p.Meta, p.Image,
		)
		if err == nil {
			if id, idErr := res.LastInsertId(); idErr == nil {
				p.ID = int(id)
			}
			return p
		}
	}

	s.mu.Lock()
	defer s.mu.Unlock()
	p.ID = s.nextPropID
	s.nextPropID++
	s.properties = append([]models.Property{p}, s.properties...)
	return p
}

func (s *Store) UpdateProperty(id int, updated models.Property) (models.Property, bool) {
	updated.ID = id
	if s.db != nil {
		res, err := s.db.Exec(
			`UPDATE properties SET type=?, title=?, neighborhood=?, price_display=?, price_band=?, meta=?, image_url=? WHERE id=?`,
			updated.Type, updated.Title, updated.Neighborhood, updated.Price, updated.PriceBand, updated.Meta, updated.Image, id,
		)
		if err == nil {
			affected, _ := res.RowsAffected()
			return updated, affected > 0
		}
	}

	s.mu.Lock()
	defer s.mu.Unlock()
	for i, p := range s.properties {
		if p.ID == id {
			if updated.Image == "" {
				updated.Image = p.Image
			}
			s.properties[i] = updated
			return updated, true
		}
	}
	return models.Property{}, false
}

func (s *Store) DeleteProperty(id int) bool {
	if s.db != nil {
		res, err := s.db.Exec(`DELETE FROM properties WHERE id=?`, id)
		if err == nil {
			affected, _ := res.RowsAffected()
			return affected > 0
		}
	}

	s.mu.Lock()
	defer s.mu.Unlock()
	for i, p := range s.properties {
		if p.ID == id {
			s.properties = append(s.properties[:i], s.properties[i+1:]...)
			return true
		}
	}
	return false
}

/* ---------- Testimonials & Articles ---------- */

func (s *Store) ListTestimonials() []models.Testimonial {
	if s.db != nil {
		rows, err := s.db.Query(`SELECT id, author, quote, rating FROM testimonials ORDER BY id ASC`)
		if err == nil {
			defer rows.Close()
			out := make([]models.Testimonial, 0)
			for rows.Next() {
				var t models.Testimonial
				if scanErr := rows.Scan(&t.ID, &t.Author, &t.Quote, &t.Rating); scanErr == nil {
					out = append(out, t)
				}
			}
			return out
		}
	}
	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]models.Testimonial, len(s.testimonials))
	copy(out, s.testimonials)
	return out
}

func (s *Store) CreateTestimonial(t models.Testimonial) models.Testimonial {
	if t.Rating <= 0 || t.Rating > 5 {
		t.Rating = 5
	}
	if s.db != nil {
		res, err := s.db.Exec(`INSERT INTO testimonials (author, quote, rating) VALUES (?, ?, ?)`, t.Author, t.Quote, t.Rating)
		if err == nil {
			if id, idErr := res.LastInsertId(); idErr == nil {
				t.ID = int(id)
			}
			return t
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	t.ID = s.nextTestID
	s.nextTestID++
	s.testimonials = append(s.testimonials, t)
	return t
}

func (s *Store) DeleteTestimonial(id int) bool {
	if s.db != nil {
		res, err := s.db.Exec(`DELETE FROM testimonials WHERE id=?`, id)
		if err == nil {
			affected, _ := res.RowsAffected()
			return affected > 0
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	for i, t := range s.testimonials {
		if t.ID == id {
			s.testimonials = append(s.testimonials[:i], s.testimonials[i+1:]...)
			return true
		}
	}
	return false
}

func (s *Store) ListArticles() []models.Article {
	if s.db != nil {
		rows, err := s.db.Query(`SELECT id, published_date, title, excerpt, image_url, body_paragraphs FROM articles ORDER BY id DESC`)
		if err == nil {
			defer rows.Close()
			out := make([]models.Article, 0)
			for rows.Next() {
				var a models.Article
				var raw string
				if scanErr := rows.Scan(&a.ID, &a.Date, &a.Title, &a.Excerpt, &a.Image, &raw); scanErr == nil {
					_ = json.Unmarshal([]byte(raw), &a.Paragraphs)
					out = append(out, a)
				}
			}
			return out
		}
	}
	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]models.Article, len(s.articles))
	copy(out, s.articles)
	return out
}

func (s *Store) CreateArticle(a models.Article) models.Article {
	if a.Date == "" {
		a.Date = time.Now().Format("2006-01-02")
	}
	if a.Image == "" {
		a.Image = "/images/blog-1.jpg"
	}
	if s.db != nil {
		raw, _ := json.Marshal(a.Paragraphs)
		res, err := s.db.Exec(
			`INSERT INTO articles (published_date, title, excerpt, image_url, body_paragraphs) VALUES (?, ?, ?, ?, ?)`,
			a.Date, a.Title, a.Excerpt, a.Image, string(raw),
		)
		if err == nil {
			if id, idErr := res.LastInsertId(); idErr == nil {
				a.ID = int(id)
			}
			return a
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	a.ID = s.nextArtID
	s.nextArtID++
	s.articles = append([]models.Article{a}, s.articles...)
	return a
}

func (s *Store) DeleteArticle(id int) bool {
	if s.db != nil {
		res, err := s.db.Exec(`DELETE FROM articles WHERE id=?`, id)
		if err == nil {
			affected, _ := res.RowsAffected()
			return affected > 0
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	for i, a := range s.articles {
		if a.ID == id {
			s.articles = append(s.articles[:i], s.articles[i+1:]...)
			return true
		}
	}
	return false
}

/* ---------- Inquiries & Newsletter ---------- */

func (s *Store) AddInquiry(req models.InquiryRequest) models.Inquiry {
	inq := models.Inquiry{
		Topic:     strings.TrimSpace(req.Topic),
		FullName:  strings.TrimSpace(req.FullName),
		Email:     strings.TrimSpace(req.Email),
		Note:      strings.TrimSpace(req.Note),
		Read:      false,
		CreatedAt: time.Now().UTC(),
	}
	if s.db != nil {
		res, err := s.db.Exec(
			`INSERT INTO inquiries (topic, full_name, email, note, is_read) VALUES (?, ?, ?, ?, FALSE)`,
			inq.Topic, inq.FullName, inq.Email, inq.Note,
		)
		if err == nil {
			if id, idErr := res.LastInsertId(); idErr == nil {
				inq.ID = int(id)
			}
			return inq
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	inq.ID = s.nextInqID
	s.nextInqID++
	s.inquiries = append([]models.Inquiry{inq}, s.inquiries...)
	return inq
}

func (s *Store) ListInquiries() []models.Inquiry {
	if s.db != nil {
		rows, err := s.db.Query(`SELECT id, topic, full_name, email, note, is_read, created_at FROM inquiries ORDER BY id DESC`)
		if err == nil {
			defer rows.Close()
			out := make([]models.Inquiry, 0)
			for rows.Next() {
				var inq models.Inquiry
				if scanErr := rows.Scan(&inq.ID, &inq.Topic, &inq.FullName, &inq.Email, &inq.Note, &inq.Read, &inq.CreatedAt); scanErr == nil {
					out = append(out, inq)
				}
			}
			return out
		}
	}
	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]models.Inquiry, len(s.inquiries))
	copy(out, s.inquiries)
	return out
}

func (s *Store) MarkInquiryRead(id int, read bool) (models.Inquiry, bool) {
	if s.db != nil {
		_, err := s.db.Exec(`UPDATE inquiries SET is_read=? WHERE id=?`, read, id)
		if err == nil {
			var inq models.Inquiry
			if scanErr := s.db.QueryRow(`SELECT id, topic, full_name, email, note, is_read, created_at FROM inquiries WHERE id=?`, id).
				Scan(&inq.ID, &inq.Topic, &inq.FullName, &inq.Email, &inq.Note, &inq.Read, &inq.CreatedAt); scanErr == nil {
				return inq, true
			}
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	for i, inq := range s.inquiries {
		if inq.ID == id {
			s.inquiries[i].Read = read
			return s.inquiries[i], true
		}
	}
	return models.Inquiry{}, false
}

func (s *Store) DeleteInquiry(id int) bool {
	if s.db != nil {
		res, err := s.db.Exec(`DELETE FROM inquiries WHERE id=?`, id)
		if err == nil {
			affected, _ := res.RowsAffected()
			return affected > 0
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	for i, inq := range s.inquiries {
		if inq.ID == id {
			s.inquiries = append(s.inquiries[:i], s.inquiries[i+1:]...)
			return true
		}
	}
	return false
}

func (s *Store) AddSubscriber(email string) models.NewsletterSubscriber {
	normalized := strings.ToLower(strings.TrimSpace(email))
	if s.db != nil {
		_, _ = s.db.Exec(`INSERT IGNORE INTO newsletter_subscribers (email) VALUES (?)`, normalized)
		var sub models.NewsletterSubscriber
		if err := s.db.QueryRow(`SELECT id, email, subscribed_at FROM newsletter_subscribers WHERE email=?`, normalized).
			Scan(&sub.ID, &sub.Email, &sub.SubscribedAt); err == nil {
			return sub
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, existing := range s.subscribers {
		if existing.Email == normalized {
			return existing
		}
	}
	sub := models.NewsletterSubscriber{
		ID:           len(s.subscribers) + 1,
		Email:        normalized,
		SubscribedAt: time.Now().UTC(),
	}
	s.subscribers = append([]models.NewsletterSubscriber{sub}, s.subscribers...)
	return sub
}

func (s *Store) ListSubscribers() []models.NewsletterSubscriber {
	if s.db != nil {
		rows, err := s.db.Query(`SELECT id, email, subscribed_at FROM newsletter_subscribers ORDER BY id DESC`)
		if err == nil {
			defer rows.Close()
			out := make([]models.NewsletterSubscriber, 0)
			for rows.Next() {
				var sub models.NewsletterSubscriber
				if scanErr := rows.Scan(&sub.ID, &sub.Email, &sub.SubscribedAt); scanErr == nil {
					out = append(out, sub)
				}
			}
			return out
		}
	}
	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]models.NewsletterSubscriber, len(s.subscribers))
	copy(out, s.subscribers)
	return out
}
