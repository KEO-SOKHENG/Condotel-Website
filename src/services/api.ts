import type {
  AdminUser,
  Article,
  Inquiry,
  NewsletterSubscriber,
  Property,
  PropertyType,
  SiteConfig,
  Testimonial,
} from '../types';

const TOKEN_KEY = 'condotel_cms_token';
const USER_KEY = 'condotel_cms_user';

export const FALLBACK_SITE_CONFIG: SiteConfig = {
  brandName: 'CONDOTEL',
  heroTitle: 'Live Where Design Moves You',
  heroSubtitleLead: 'Architectural condotels. Hospitality precision.',
  heroSubtitleRest: 'A clearer path to own or stay in what’s next.',
  heroCtaLabel: 'Explore Residences',
  whyLeadStrong: 'Your life’s evolving. Don’t just stay in a room — own what’s next.',
  whyLeadMuted:
    'Condotel blends hotel-grade hospitality, architectural clarity, and turnkey asset stewardship crafted by KEO SOKHENG.',
  contactEmail: 'www.keo.sokheng123@gmail.com',
  contactPhone: '+855 12 994 996',
  headOffice: 'Phnom Penh · New York — Architectural Condotel Collection',
};

export const FALLBACK_TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    author: 'NING',
    quote:
      '“My Condotel advisor walked me through every detail and negotiated $70,000 below asking on a penthouse suite I thought was out of reach. For the first time, I felt completely protected and heard.”',
    rating: 5,
  },
  {
    id: 2,
    author: 'ANNA N.',
    quote:
      '“We sold our Williamsburg loft in eleven days above ask. Their architectural staging and calm pricing strategy removed all the noise and delivered a seamless closing from day one.”',
    rating: 5,
  },
  {
    id: 3,
    author: 'MELISSA',
    quote:
      '“After months of dead-end listings, Condotel matched us with an advisor who actually listened to how we live. Within two weeks we toured an off-market Chelsea residence and knew immediately it was home.”',
    rating: 5,
  },
  {
    id: 4,
    author: 'LAUREN K.',
    quote:
      '“Relocating to Hoboken felt overwhelming until we met the Condotel team. They mapped out every commute, neighborhood rhythm, and yield projection with honesty and zero sales pressure.”',
    rating: 5,
  },
  {
    id: 5,
    author: 'ANDREW',
    quote:
      '“As an investor acquiring a boutique condotel residence, I needed sharp numbers and real hospitality intuition. Condotel handled financing intros, negotiation, and turnkey management effortlessly.”',
    rating: 5,
  },
];

export const FALLBACK_ARTICLES: Article[] = [
  {
    id: 1,
    date: '2026-09-02',
    title: 'Q3 2026 Condotel Market Report: Clarity in a Shifting Luxury Cycle',
    excerpt:
      'Inventory across prime Manhattan and waterfront condotel towers is tightening as buyers focus on turnkey architectural residences.',
    image: '/images/blog-1.jpg',
    paragraphs: [
      'Across Manhattan, prime Brooklyn, and the Hudson waterfront, the third quarter of 2026 has rewarded buyers and owners who lead with precision rather than urgency. Well-positioned turnkey condotel residences are moving 24% faster than conventional comparable units.',
      'Cash transactions continue to represent a meaningful share of contracts above $2M, while financed buyers are leaning on flexible jumbo mortgage structures and hyper-local yield data to negotiate cleanly.',
      'At Condotel, our advisors pair real-time hospitality occupancy data with direct architectural curation—giving clients clarity before a residence ever hits public portals.',
    ],
  },
  {
    id: 2,
    date: '2026-08-18',
    title: 'Inside the Quiet Luxury Condotel Boom: Design That Holds Value',
    excerpt:
      'Why travertine kitchens, hospitality-grade amenities, and flexible urban residences are outperforming conventional high-rise inventory.',
    image: '/images/blog-2.jpg',
    paragraphs: [
      'Modern urban buyers are rethinking ownership. Instead of choosing between a full-time residence and a passive hospitality asset, boutique condotel developments blend architectural restraint—travertine stone, warm oak, serene daylight—with white-glove hotel operations.',
      'Properties with thoughtful floor plans, dedicated concierge management, and strong neighborhood walkability are consistently outperforming conventional high-rise inventory in both resale liquidity and rental yield.',
    ],
  },
  {
    id: 3,
    date: '2026-07-29',
    title: 'Neighborhood Alignment Guide: Where Modern Owners Are Moving Next',
    excerpt:
      'From Hoboken’s waterfront towers to West Hartford’s tree-lined avenues, explore the micro-markets defining this year’s smartest moves.',
    image: '/images/blog-3.jpg',
    paragraphs: [
      'Every move starts with a rhythm of life. Williamsburg and Chelsea remain magnets for architectural loft living, while Astoria and the Upper West Side offer enduring community character and transit convenience.',
      'Our neighborhood specialists live and work in these micro-markets daily—helping you look past headlines to find the residence that truly fits your next chapter.',
    ],
  },
];

export const FALLBACK_PROPERTIES: Property[] = [
  {
    id: 1,
    type: 'condotel',
    title: 'The Mercer Glass Condotel Penthouse',
    neighborhood: 'Chelsea, NY',
    price: '$3,450,000',
    priceBand: 'over2m',
    meta: '3 Bed · 3.5 Bath · 2,480 sq ft · Private Terrace',
    image: '/images/hero-building.jpg',
  },
  {
    id: 2,
    type: 'condotel',
    title: 'Condotel Residence 42A Waterfront',
    neighborhood: 'Downtown Jersey City, NJ',
    price: '$1,420,000',
    priceBand: 'under2m',
    meta: '2 Bed · Full Hotel Services · 7.4% Projected Yield',
    image: '/images/blog-1.jpg',
  },
  {
    id: 3,
    type: 'condotel',
    title: 'The Terrace Arch Managed Suite',
    neighborhood: 'Chelsea, NY',
    price: '$2,680,000',
    priceBand: 'over2m',
    meta: '2 Bed · Concierge & Spa · Turnkey Managed Asset',
    image: '/images/service-management.jpg',
  },
  {
    id: 4,
    type: 'buy',
    title: 'Northside Architectural Loft',
    neighborhood: 'Williamsburg, NY',
    price: '$1,890,000',
    priceBand: 'under2m',
    meta: '2 Bed · 2 Bath · 1,620 sq ft · Double-Height Ceilings',
    image: '/images/chevron-3.jpg',
  },
  {
    id: 5,
    type: 'buy',
    title: 'Hudson Waterfront Residence',
    neighborhood: 'Hoboken, NJ',
    price: '$1,650,000',
    priceBand: 'under2m',
    meta: '3 Bed · 2.5 Bath · 1,940 sq ft · Skyline Views',
    image: '/images/why-aerial.jpg',
  },
  {
    id: 6,
    type: 'rent',
    title: 'Sunlit Park-Facing Suite',
    neighborhood: 'Upper West Side, NY',
    price: '$7,800 / mo',
    priceBand: 'over2m',
    meta: '2 Bed · 2 Bath · 1,350 sq ft · Doorman & Roof Deck',
    image: '/images/chevron-2.jpg',
  },
];

/* ---------- Auth Helpers ---------- */

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredAdminUser(): AdminUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    return null;
  }
}

function authHeaders(): HeadersInit {
  const token = getAuthToken();
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

export async function adminLogin(email: string, password: string): Promise<AdminUser> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json()) as { token?: string; user?: AdminUser; error?: string };
  if (!res.ok || !data.token || !data.user) {
    throw new Error(data.error || 'Invalid credentials');
  }
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

export async function adminLogout(): Promise<void> {
  try {
    await fetch('/api/admin/logout', { method: 'POST', headers: authHeaders() });
  } catch {
    // ignore network error on logout
  }
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function verifyAdminSession(): Promise<AdminUser | null> {
  const token = getAuthToken();
  if (!token) return null;
  try {
    const res = await fetch('/api/admin/me', { headers: authHeaders() });
    if (!res.ok) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      return null;
    }
    const data = (await res.json()) as { user: AdminUser };
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data.user;
  } catch {
    return null;
  }
}

export async function adminChangePassword(
  currentPassword: string,
  newPassword: string
): Promise<string> {
  const res = await fetch('/api/admin/password', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = (await res.json()) as { message?: string; error?: string };
  if (!res.ok) throw new Error(data.error || 'Failed to update password');
  return data.message || 'Password updated successfully.';
}

/* ---------- Public API ---------- */

export async function fetchSiteConfig(): Promise<SiteConfig> {
  try {
    const res = await fetch('/api/site-config');
    if (!res.ok) throw new Error('API unavailable');
    return (await res.json()) as SiteConfig;
  } catch {
    return FALLBACK_SITE_CONFIG;
  }
}

export async function fetchProperties(params: {
  type: PropertyType;
  q: string;
  priceBand: string;
}): Promise<Property[]> {
  try {
    const query = new URLSearchParams();
    if (params.type && params.type !== 'all') query.set('type', params.type);
    if (params.q.trim()) query.set('q', params.q.trim());
    if (params.priceBand && params.priceBand !== 'all') query.set('priceBand', params.priceBand);

    const res = await fetch(`/api/properties?${query.toString()}`);
    if (!res.ok) throw new Error('API unavailable');
    const data = (await res.json()) as { items: Property[] };
    return data.items;
  } catch {
    const q = params.q.trim().toLowerCase();
    return FALLBACK_PROPERTIES.filter((item) => {
      const okType = params.type === 'all' || item.type === params.type;
      const okBand = params.priceBand === 'all' || item.priceBand === params.priceBand;
      const okQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.neighborhood.toLowerCase().includes(q);
      return okType && okBand && okQ;
    });
  }
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  try {
    const res = await fetch('/api/testimonials');
    if (!res.ok) throw new Error('API unavailable');
    const data = (await res.json()) as { items: Testimonial[] };
    return data.items;
  } catch {
    return FALLBACK_TESTIMONIALS;
  }
}

export async function fetchArticles(): Promise<Article[]> {
  try {
    const res = await fetch('/api/articles');
    if (!res.ok) throw new Error('API unavailable');
    const data = (await res.json()) as { items: Article[] };
    return data.items;
  } catch {
    return FALLBACK_ARTICLES;
  }
}

export async function submitInquiry(payload: {
  topic: string;
  fullName: string;
  email: string;
  note: string;
}): Promise<string> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as { message?: string; error?: string };
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data.message || 'Thank you — a Condotel advisor will reach out within 2 hours.';
}

export async function subscribeNewsletter(email: string): Promise<string> {
  const res = await fetch('/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = (await res.json()) as { message?: string; error?: string };
  if (!res.ok) throw new Error(data.error || 'Invalid email');
  return data.message || 'Subscribed. Welcome to the Condotel weekly market briefing.';
}

/* ---------- Admin CMS API ---------- */

export async function adminUpdateSiteConfig(cfg: SiteConfig): Promise<SiteConfig> {
  const res = await fetch('/api/admin/site-config', {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(cfg),
  });
  if (!res.ok) throw new Error('Failed to save site settings');
  return (await res.json()) as SiteConfig;
}

export async function adminCreateProperty(p: Omit<Property, 'id'>): Promise<Property> {
  const res = await fetch('/api/admin/properties', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(p),
  });
  if (!res.ok) throw new Error('Failed to create property');
  return (await res.json()) as Property;
}

export async function adminUpdateProperty(id: number, p: Omit<Property, 'id'>): Promise<Property> {
  const res = await fetch(`/api/admin/properties/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(p),
  });
  if (!res.ok) throw new Error('Failed to update property');
  return (await res.json()) as Property;
}

export async function adminDeleteProperty(id: number): Promise<void> {
  const res = await fetch(`/api/admin/properties/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete property');
}

export async function adminFetchInbox(): Promise<{
  inquiries: Inquiry[];
  subscribers: NewsletterSubscriber[];
}> {
  const res = await fetch('/api/admin/inquiries', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to load inbox');
  return (await res.json()) as { inquiries: Inquiry[]; subscribers: NewsletterSubscriber[] };
}

export async function adminToggleInquiryRead(id: number, read: boolean): Promise<Inquiry> {
  const res = await fetch(`/api/admin/inquiries/${id}/read`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify({ read }),
  });
  if (!res.ok) throw new Error('Failed to update inquiry');
  return (await res.json()) as Inquiry;
}

export async function adminDeleteInquiry(id: number): Promise<void> {
  const res = await fetch(`/api/admin/inquiries/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete inquiry');
}

export async function adminCreateTestimonial(
  t: Omit<Testimonial, 'id'>
): Promise<Testimonial> {
  const res = await fetch('/api/admin/testimonials', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(t),
  });
  if (!res.ok) throw new Error('Failed to create testimonial');
  return (await res.json()) as Testimonial;
}

export async function adminDeleteTestimonial(id: number): Promise<void> {
  const res = await fetch(`/api/admin/testimonials/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete testimonial');
}

export async function adminCreateArticle(a: Omit<Article, 'id'>): Promise<Article> {
  const res = await fetch('/api/admin/articles', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(a),
  });
  if (!res.ok) throw new Error('Failed to create article');
  return (await res.json()) as Article;
}

export async function adminDeleteArticle(id: number): Promise<void> {
  const res = await fetch(`/api/admin/articles/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to delete article');
}
