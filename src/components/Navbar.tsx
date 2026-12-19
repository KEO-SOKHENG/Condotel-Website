import { E } from '../studio/E';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, LayoutDashboard, Menu, X } from 'lucide-react';
import { CondotelLogo } from './Logo';
import type { ActiveModal } from '../types';

interface NavbarProps {
  onOpenModal: (modal: ActiveModal) => void;
}

const DROPDOWNS = [
  {
    label: 'Residences',
    items: [
      { label: 'Managed Condotels', href: '#services' },
      { label: 'Why Condotel', href: '#why-condotel' },
      { label: 'Schedule Private Tour', topic: 'Private Tour' },
    ],
  },
  {
    label: 'Advisory',
    items: [
      { label: 'Owner Equity Program', href: '#for-partners' },
      { label: 'Yield & Management', href: '#support' },
      { label: 'Hospitality Standards', topic: 'Hospitality Standards' },
    ],
  },
  {
    label: 'Resources',
    items: [
      { label: 'Market Briefings', href: '#blog' },
      { label: 'Mortgage Advisory', href: '#support' },
      { label: 'Acquisition Process', href: '#rewired' },
    ],
  },
  {
    label: 'About',
    items: [
      { label: 'Design Philosophy', href: '#philosophy' },
      { label: 'Client Stories', href: '#testimonials' },
      { label: 'KEO SOKHENG Studio', href: '#footer' },
    ],
  },
];

export function Navbar({ onOpenModal }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'glass border-b border-[#E8E8E3] py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-5 md:px-10 lg:px-16">
          <a
            href="#top"
            className="inline-flex items-center transition-opacity hover:opacity-80"
            aria-label="Condotel Home"
          >
            <CondotelLogo />
          </a>

          <nav className="hidden items-center gap-6 lg:flex xl:gap-8" aria-label="Primary Navigation">
            <button
              type="button"
              onClick={() => onOpenModal({ type: 'search' })}
              className="cursor-pointer text-[0.88rem] font-medium text-[#0F172A] transition-colors hover:text-[#2563EB]"
            >
              <E k="nav.search">Search</E>
            </button>
            <a
              href="#neighborhoods"
              className="text-[0.88rem] font-medium text-[#0F172A] transition-colors hover:text-[#2563EB]"
            >
              <E k="nav.locations">Locations</E>
            </a>
            <a
              href="#for-partners"
              className="text-[0.88rem] font-medium text-[#0F172A] transition-colors hover:text-[#2563EB]"
            >
              <E k="nav.owners">Owners</E>
            </a>

            {DROPDOWNS.map((group) => (
              <div key={group.label} className="group relative">
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 py-1 text-[0.88rem] font-medium text-[#0F172A] transition-colors hover:text-[#2563EB]"
                >
                  <E k={`nav.${group.label.toLowerCase()}`}>{group.label}</E>
                  <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                <div className="invisible absolute top-full -left-3 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100">
                  <div className="flex min-w-[220px] flex-col gap-0.5 rounded-xl border border-[#E8E8E3] bg-white p-2 shadow-[0_20px_35px_-5px_rgba(15,23,42,0.09)]">
                    {group.items.map((item) =>
                      item.href ? (
                        <a
                          key={item.label}
                          href={item.href}
                          className="rounded-lg px-3 py-2 text-left text-[0.85rem] text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => onOpenModal({ type: 'contact', topic: item.topic })}
                          className="cursor-pointer rounded-lg px-3 py-2 text-left text-[0.85rem] text-[#334155] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                        >
                          {item.label}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-[0.84rem] font-medium text-white shadow-[0_0_25px_-5px_rgba(37,99,235,0.45)] transition-all duration-300 hover:bg-[#1D4ED8]"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>CMS Studio</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#0F172A] lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-[#FAFAF8] px-6 pt-24 pb-10 lg:hidden"
          >
            <div className="flex flex-col gap-5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenModal({ type: 'search' });
                }}
                className="border-b border-[#E8E8E3] pb-3 text-left text-2xl font-normal tracking-tight text-[#0F172A]"
              >
                Explore Residences
              </button>
              {[
                { label: 'Locations', href: '#neighborhoods' },
                { label: 'Owners & Partners', href: '#for-partners' },
                { label: 'Services', href: '#services' },
                { label: 'Market Briefings', href: '#blog' },
                { label: 'About Condotel', href: '#why-condotel' },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-[#E8E8E3] pb-3 text-2xl font-normal tracking-tight text-[#0F172A]"
                >
                  {link.label}
                </a>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#2563EB] px-6 py-3 text-base font-medium text-white"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Open CMS Studio</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
