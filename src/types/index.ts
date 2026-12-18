export type PropertyType = 'all' | 'buy' | 'rent' | 'condotel';

export interface SiteConfig {
  brandName: string;
  heroTitle: string;
  heroSubtitleLead: string;
  heroSubtitleRest: string;
  heroCtaLabel: string;
  whyLeadStrong: string;
  whyLeadMuted: string;
  contactEmail: string;
  contactPhone: string;
  headOffice: string;
}

export interface Property {
  id: number;
  type: 'buy' | 'rent' | 'condotel';
  title: string;
  neighborhood: string;
  price: string;
  priceBand: 'under2m' | 'over2m';
  meta: string;
  image: string;
}

export interface Testimonial {
  id: number;
  author: string;
  quote: string;
  rating: number;
}

export interface Article {
  id: number;
  date: string;
  title: string;
  excerpt: string;
  image: string;
  paragraphs: string[];
}

export interface Inquiry {
  id: number;
  topic: string;
  fullName: string;
  email: string;
  note: string;
  read: boolean;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  subscribedAt: string;
}

export interface AdminUser {
  email: string;
  name: string;
  role: string;
}

export type ActiveModal =
  | { type: 'none' }
  | { type: 'search'; neighborhood?: string }
  | { type: 'contact'; topic?: string }
  | { type: 'article'; article: Article };
