package models

import "encoding/json"

import "time"

type SiteConfig struct {
	BrandName        string `json:"brandName"`
	HeroTitle        string `json:"heroTitle"`
	HeroSubtitleLead string `json:"heroSubtitleLead"`
	HeroSubtitleRest string `json:"heroSubtitleRest"`
	HeroCtaLabel     string `json:"heroCtaLabel"`
	WhyLeadStrong    string `json:"whyLeadStrong"`
	WhyLeadMuted     string `json:"whyLeadMuted"`
	ContactEmail     string `json:"contactEmail"`
	ContactPhone     string `json:"contactPhone"`
	HeadOffice       string `json:"headOffice"`
}

type Property struct {
	ID           int    `json:"id"`
	Type         string `json:"type"`
	Title        string `json:"title"`
	Neighborhood string `json:"neighborhood"`
	Price        string `json:"price"`
	PriceBand    string `json:"priceBand"`
	Meta         string `json:"meta"`
	Image        string `json:"image"`
}

type Testimonial struct {
	ID     int    `json:"id"`
	Author string `json:"author"`
	Quote  string `json:"quote"`
	Rating int    `json:"rating"`
}

type Article struct {
	ID         int      `json:"id"`
	Date       string   `json:"date"`
	Title      string   `json:"title"`
	Excerpt    string   `json:"excerpt"`
	Image      string   `json:"image"`
	Paragraphs []string `json:"paragraphs"`
}

type InquiryRequest struct {
	Topic    string `json:"topic"`
	FullName string `json:"fullName"`
	Email    string `json:"email"`
	Note     string `json:"note"`
}

type Inquiry struct {
	ID        int       `json:"id"`
	Topic     string    `json:"topic"`
	FullName  string    `json:"fullName"`
	Email     string    `json:"email"`
	Note      string    `json:"note"`
	Read      bool      `json:"read"`
	CreatedAt time.Time `json:"createdAt"`
}

type NewsletterRequest struct {
	Email string `json:"email"`
}

type NewsletterSubscriber struct {
	ID           int       `json:"id"`
	Email        string    `json:"email"`
	SubscribedAt time.Time `json:"subscribedAt"`
}

type AdminUser struct {
	Email string `json:"email"`
	Name  string `json:"name"`
	Role  string `json:"role"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type PasswordChangeRequest struct {
	CurrentPassword string `json:"currentPassword"`
	NewPassword     string `json:"newPassword"`
}

type StudioPage struct {
	Draft            json.RawMessage `json:"draft"`
	Published        json.RawMessage `json:"-"`
	Version          int             `json:"version"`
	PublishedVersion int             `json:"publishedVersion"`
}

type StudioVersion struct {
	ID        int       `json:"id"`
	Version   int       `json:"version"`
	Author    string    `json:"author"`
	CreatedAt time.Time `json:"createdAt"`
}

type Media struct {
	ContentType string
	Data        []byte
}
