import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { fetchProperties, submitInquiry } from '../services/api';
import type { ActiveModal, Property, PropertyType } from '../types';

interface ModalsProps {
  modal: ActiveModal;
  onClose: () => void;
}

export function Modals({ modal, onClose }: ModalsProps) {
  const [searchTab, setSearchTab] = useState<PropertyType>('condotel');
  const [query, setQuery] = useState('');
  const [priceBand, setPriceBand] = useState('all');
  const [listings, setListings] = useState<Property[]>([]);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactNote, setContactNote] = useState('');
  const [contactStatus, setContactStatus] = useState('');

  useEffect(() => {
    if (modal.type === 'search') {
      if (modal.neighborhood) {
        setQuery(modal.neighborhood);
        setSearchTab('all');
      } else {
        setQuery('');
        setSearchTab('condotel');
      }
      setPriceBand('all');
    }
    if (modal.type === 'contact') setContactStatus('');
  }, [modal]);

  useEffect(() => {
    if (modal.type !== 'search') return;
    let active = true;
    fetchProperties({ type: searchTab, q: query, priceBand }).then((items) => {
      if (active) setListings(items);
    });
    return () => {
      active = false;
    };
  }, [modal.type, searchTab, query, priceBand]);

  useEffect(() => {
    if (modal.type === 'none') return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [modal.type, onClose]);

  async function handleContactSubmit(e: FormEvent) {
    e.preventDefault();
    const topic = modal.type === 'contact' && modal.topic ? modal.topic : 'General Inquiry';
    try {
      const msg = await submitInquiry({
        topic,
        fullName: contactName,
        email: contactEmail,
        note: contactNote,
      });
      setContactStatus(msg);
      setContactName('');
      setContactEmail('');
      setContactNote('');
    } catch {
      setContactStatus('Please enter a valid name and email address.');
    }
  }

  const isWide = modal.type === 'search' || modal.type === 'article';

  return (
    <AnimatePresence>
      {modal.type !== 'none' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className={`max-h-[90vh] w-full overflow-y-auto border border-[#E8E8E3] bg-[#FAFAF8] p-7 text-[#0F172A] shadow-[0_32px_80px_rgba(15,23,42,0.3)] md:p-10 ${
              isWide ? 'max-w-[860px]' : 'max-w-[520px]'
            }`}
          >
            {/* SEARCH MODAL */}
            {modal.type === 'search' && (
              <>
                <div className="mb-7 flex items-start justify-between gap-4">
                  <div>
                    <span className="mb-1 block font-mono text-[0.76rem] font-semibold tracking-[0.1em] text-[#2563EB] uppercase">
                      Condotel Residence Search
                    </span>
                    <h3 className="text-[clamp(1.4rem,2.4vw,1.95rem)] leading-[1.15] font-medium tracking-[-0.025em]">
                      Find what fits your next chapter.
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8E8E3] bg-white transition-colors hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mb-5 flex flex-wrap gap-2" role="tablist">
                  {(['condotel', 'buy', 'rent', 'all'] as PropertyType[]).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={searchTab === tab}
                      onClick={() => setSearchTab(tab)}
                      className={`cursor-pointer rounded-full border px-5 py-2 text-[0.85rem] font-medium capitalize transition-colors ${
                        searchTab === tab
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-[#E8E8E3] bg-white text-[#0F172A] hover:border-[#2563EB]'
                      }`}
                    >
                      {tab === 'all' ? 'All' : tab}
                    </button>
                  ))}
                </div>

                <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_190px]">
                  <input
                    id="propertySearchQuery"
                    name="propertySearchQuery"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search location (e.g. Chelsea, Williamsburg, Hoboken)..."
                    className="w-full border border-[#E8E8E3] bg-white px-4 py-3 text-[0.92rem] outline-none focus:border-[#2563EB]"
                  />
                  <select
                    id="propertyPriceBand"
                    name="propertyPriceBand"
                    value={priceBand}
                    onChange={(e) => setPriceBand(e.target.value)}
                    aria-label="Price range"
                    className="w-full border border-[#E8E8E3] bg-white px-4 py-3 text-[0.92rem] outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">Any Price</option>
                    <option value="under2m">Under $2M / $6k mo</option>
                    <option value="over2m">$2M+ / $6k+ mo</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {listings.length === 0 ? (
                    <p className="col-span-full py-6 text-[#64748B]">
                      No residences match that filter yet. Try clearing your search or switching tabs.
                    </p>
                  ) : (
                    listings.map((item) => (
                      <article
                        key={item.id}
                        className="overflow-hidden border border-[#E8E8E3] bg-white transition-all hover:border-[#2563EB] hover:shadow-[0_12px_28px_-6px_rgba(15,23,42,0.08)]"
                      >
                        <div className="relative">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="aspect-[16/10] w-full object-cover"
                          />
                          <span className="absolute top-3 left-3 rounded-full bg-[#0F172A]/85 px-2.5 py-0.5 font-mono text-[0.7rem] font-medium text-white uppercase backdrop-blur-sm">
                            {item.type}
                          </span>
                        </div>
                        <div className="p-4">
                          <div className="font-mono text-[1.08rem] font-semibold tracking-[-0.02em] text-[#2563EB]">
                            {item.price}
                          </div>
                          <div className="mt-1 text-[0.94rem] font-medium text-[#0F172A]">
                            {item.title}
                          </div>
                          <div className="text-[0.82rem] text-[#64748B]">{item.neighborhood}</div>
                          <div className="mt-1.5 text-[0.78rem] text-[#94A3B8]">{item.meta}</div>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </>
            )}

            {/* CONTACT MODAL */}
            {modal.type === 'contact' && (
              <>
                <div className="mb-7 flex items-start justify-between gap-4">
                  <div>
                    <span className="mb-1 block font-mono text-[0.76rem] font-semibold tracking-[0.1em] text-[#2563EB] uppercase">
                      {modal.topic || 'Talk to an Advisor'}
                    </span>
                    <h3 className="text-[clamp(1.4rem,2.4vw,1.95rem)] leading-[1.15] font-medium tracking-[-0.025em]">
                      Let’s map your next move.
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8E8E3] bg-white transition-colors hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleContactSubmit} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contactName" className="text-[0.82rem] font-medium text-[#334155]">
                      Full Name
                    </label>
                    <input
                      id="contactName"
                      name="contactName"
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full border border-[#E8E8E3] bg-white px-4 py-3 text-[0.92rem] outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contactEmail" className="text-[0.82rem] font-medium text-[#334155]">
                      Email Address
                    </label>
                    <input
                      id="contactEmail"
                      name="contactEmail"
                      type="email"
                      required
                      autoComplete="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className="w-full border border-[#E8E8E3] bg-white px-4 py-3 text-[0.92rem] outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contactNote" className="text-[0.82rem] font-medium text-[#334155]">
                      What are you looking for?
                    </label>
                    <textarea
                      id="contactNote"
                      name="contactNote"
                      rows={3}
                      value={contactNote}
                      onChange={(e) => setContactNote(e.target.value)}
                      placeholder="Tell us your target location, budget, or question..."
                      className="w-full border border-[#E8E8E3] bg-white px-4 py-3 text-[0.92rem] outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="group mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2563EB] px-6 py-3.5 text-[0.92rem] font-medium text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    <span>Connect with an Advisor</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                  {contactStatus && (
                    <p aria-live="polite" className="text-[0.88rem] text-emerald-700">
                      {contactStatus}
                    </p>
                  )}
                </form>
              </>
            )}

            {/* ARTICLE READER MODAL */}
            {modal.type === 'article' && (
              <>
                <div className="mb-7 flex items-start justify-between gap-4">
                  <div>
                    <span className="mb-1 block font-mono text-[0.76rem] font-semibold tracking-[0.1em] text-[#2563EB] uppercase">
                      {modal.article.date}
                    </span>
                    <h3 className="text-[clamp(1.4rem,2.4vw,1.95rem)] leading-[1.15] font-medium tracking-[-0.025em]">
                      {modal.article.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8E8E3] bg-white transition-colors hover:border-[#0F172A] hover:bg-[#0F172A] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-col gap-5">
                  <img
                    src={modal.article.image}
                    alt={modal.article.title}
                    className="aspect-[16/9] w-full border border-[#E8E8E3] object-cover"
                  />
                  {modal.article.paragraphs.map((p, i) => (
                    <p key={i} className="text-[1rem] leading-[1.7] text-[#334155]">
                      {p}
                    </p>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
