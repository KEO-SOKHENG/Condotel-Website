import { useEffect, useState, type FormEvent } from 'react';
import { Check, Plus, Save, Trash2 } from 'lucide-react';
import {
  FALLBACK_SITE_CONFIG,
  adminCreateArticle,
  adminCreateTestimonial,
  adminDeleteArticle,
  adminDeleteTestimonial,
  adminUpdateSiteConfig,
  fetchArticles,
  fetchSiteConfig,
  fetchTestimonials,
} from '../../services/api';
import type { Article, SiteConfig, Testimonial } from '../../types';

export function AdminContentPage() {
  const [config, setConfig] = useState<SiteConfig>(FALLBACK_SITE_CONFIG);
  const [savedNotice, setSavedNotice] = useState(false);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);

  const [newAuthor, setNewAuthor] = useState('');
  const [newQuote, setNewQuote] = useState('');

  const [newArtTitle, setNewArtTitle] = useState('');
  const [newArtExcerpt, setNewArtExcerpt] = useState('');

  useEffect(() => {
    fetchSiteConfig().then(setConfig);
    fetchTestimonials().then(setTestimonials);
    fetchArticles().then(setArticles);
  }, []);

  async function handleSaveConfig(e: FormEvent) {
    e.preventDefault();
    const updated = await adminUpdateSiteConfig(config);
    setConfig(updated);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  }

  async function handleAddTestimonial(e: FormEvent) {
    e.preventDefault();
    if (!newAuthor.trim() || !newQuote.trim()) return;
    await adminCreateTestimonial({
      author: newAuthor.trim().toUpperCase(),
      quote: newQuote.trim(),
      rating: 5,
    });
    setNewAuthor('');
    setNewQuote('');
    setTestimonials(await fetchTestimonials());
  }

  async function handleAddArticle(e: FormEvent) {
    e.preventDefault();
    if (!newArtTitle.trim()) return;
    await adminCreateArticle({
      date: new Date().toISOString().slice(0, 10),
      title: newArtTitle.trim(),
      excerpt: newArtExcerpt.trim() || 'Editorial briefing published from Condotel CMS Studio.',
      image: '/images/blog-2.jpg',
      paragraphs: [
        newArtExcerpt.trim() || 'Editorial briefing published from Condotel CMS Studio.',
      ],
    });
    setNewArtTitle('');
    setNewArtExcerpt('');
    setArticles(await fetchArticles());
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs font-semibold text-[#2563EB] uppercase">
          Visual Content Studio
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
          Editorial Copy, Testimonials &amp; Journal
        </h1>
      </div>

      {/* Site Hero & Brand Copy */}
      <form
        onSubmit={handleSaveConfig}
        className="rounded-2xl border border-[#E8E8E3] bg-white p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#0F172A]">Homepage Hero &amp; Contact Settings</h2>
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
          >
            {savedNotice ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            <span>{savedNotice ? 'Saved Live!' : 'Publish Changes'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Hero Headline</label>
            <input
              type="text"
              value={config.heroTitle}
              onChange={(e) => setConfig({ ...config, heroTitle: e.target.value })}
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Hero CTA Button</label>
            <input
              type="text"
              value={config.heroCtaLabel}
              onChange={(e) => setConfig({ ...config, heroCtaLabel: e.target.value })}
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Hero Subtitle (Primary)</label>
            <input
              type="text"
              value={config.heroSubtitleLead}
              onChange={(e) => setConfig({ ...config, heroSubtitleLead: e.target.value })}
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Hero Subtitle (Muted)</label>
            <input
              type="text"
              value={config.heroSubtitleRest}
              onChange={(e) => setConfig({ ...config, heroSubtitleRest: e.target.value })}
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Contact Email</label>
            <input
              type="email"
              value={config.contactEmail}
              onChange={(e) => setConfig({ ...config, contactEmail: e.target.value })}
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Contact Phone</label>
            <input
              type="text"
              value={config.contactPhone}
              onChange={(e) => setConfig({ ...config, contactPhone: e.target.value })}
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>
      </form>

      {/* Testimonials & Journal */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E8E8E3] bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-[#0F172A]">
            Client Testimonials ({testimonials.length})
          </h2>
          <form onSubmit={handleAddTestimonial} className="mb-5 space-y-2.5">
            <input
              type="text"
              value={newAuthor}
              onChange={(e) => setNewAuthor(e.target.value)}
              placeholder="Client name (e.g. SOKHENG)"
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2 text-sm outline-none focus:border-[#2563EB]"
            />
            <textarea
              rows={2}
              value={newQuote}
              onChange={(e) => setNewQuote(e.target.value)}
              placeholder="Client testimonial quote..."
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2 text-sm outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Testimonial
            </button>
          </form>

          <div className="space-y-3">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E8E8E3] bg-[#FAFAF8] p-3.5"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#2563EB]">{t.author}</span>
                  <p className="mt-1 text-xs leading-relaxed text-[#334155]">{t.quote}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminDeleteTestimonial(t.id);
                    setTestimonials(await fetchTestimonials());
                  }}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8E8E3] bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-[#0F172A]">
            Journal Briefings ({articles.length})
          </h2>
          <form onSubmit={handleAddArticle} className="mb-5 space-y-2.5">
            <input
              type="text"
              value={newArtTitle}
              onChange={(e) => setNewArtTitle(e.target.value)}
              placeholder="Article headline..."
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2 text-sm outline-none focus:border-[#2563EB]"
            />
            <textarea
              rows={2}
              value={newArtExcerpt}
              onChange={(e) => setNewArtExcerpt(e.target.value)}
              placeholder="Short editorial excerpt..."
              className="w-full rounded-xl border border-[#E8E8E3] px-3.5 py-2 text-sm outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
            >
              <Plus className="h-3.5 w-3.5" /> Publish Briefing
            </button>
          </form>

          <div className="space-y-3">
            {articles.map((art) => (
              <div
                key={art.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[#E8E8E3] bg-[#FAFAF8] p-3.5"
              >
                <div>
                  <span className="font-mono text-[0.72rem] text-[#2563EB]">{art.date}</span>
                  <h3 className="text-sm font-medium text-[#0F172A]">{art.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await adminDeleteArticle(art.id);
                    setArticles(await fetchArticles());
                  }}
                  className="cursor-pointer rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  aria-label="Delete article"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
