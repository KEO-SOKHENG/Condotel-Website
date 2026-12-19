import { E } from '../studio/E';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CondotelLogo } from './Logo';
import { subscribeNewsletter } from '../services/api';
import type { ActiveModal, SiteConfig } from '../types';

interface FooterProps {
  config: SiteConfig;
  onOpenModal: (modal: ActiveModal) => void;
}

export function Footer({ config, onOpenModal }: FooterProps) {
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; isError: boolean } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setFeedback({ text: 'Please enter a valid email address.', isError: true });
      return;
    }
    setSubmitting(true);
    try {
      const msg = await subscribeNewsletter(trimmed);
      setFeedback({ text: msg, isError: false });
      setEmail('');
    } catch {
      setFeedback({ text: 'Could not subscribe right now. Please try again.', isError: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer id="footer" className="bg-[#0F172A] pt-[clamp(4.5rem,8vw,7rem)] pb-10 text-white">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-12 pb-[clamp(4rem,7vw,6.5rem)] md:grid-cols-2 lg:grid-cols-[1.5fr_0.75fr_0.45fr] lg:gap-20">
          {/* Newsletter & Contact */}
          <div>
            <div className="mb-14 max-w-[460px]">
              <E as="h3" k="footer.newsletter" className="mb-4 text-[1.15rem] font-normal text-white">{"Subscribe to Condotel Briefings"}</E>
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex items-center border-b border-white/30 pb-2.5 transition-colors focus-within:border-[#3B82F6]"
              >
                <input
                  id="newsletterEmail"
                  name="newsletterEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  aria-label="Email address"
                  className="flex-1 bg-transparent text-[1rem] text-white outline-none placeholder:text-[#94A3B8]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label="Subscribe"
                  className="cursor-pointer px-1 text-[#60A5FA] transition-transform hover:translate-x-1 disabled:opacity-50"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>
              </form>
              {feedback && (
                <p
                  aria-live="polite"
                  className={`mt-2.5 text-[0.84rem] ${
                    feedback.isError ? 'text-rose-400' : 'text-emerald-300'
                  }`}
                >
                  {feedback.text}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <span className="mb-1.5 block font-mono text-[0.74rem] text-[#94A3B8] uppercase">
                  Studio
                </span>
                <E as="p" k="footer.office" className="text-[0.9rem] leading-[1.5] text-white">{config.headOffice}</E>
              </div>
              <div>
                <span className="mb-1.5 block font-mono text-[0.74rem] text-[#94A3B8] uppercase">
                  Email Us
                </span>
                <E
                  as="a"
                  k="footer.email"
                  href={`mailto:${config.contactEmail}`}
                  className="text-[0.9rem] break-all text-white transition-colors hover:text-[#60A5FA]"
                >
                  {config.contactEmail}
                </E>
              </div>
              <div>
                <span className="mb-1.5 block font-mono text-[0.74rem] text-[#94A3B8] uppercase">
                  Call Us
                </span>
                <E
                  as="a"
                  k="footer.phone"
                  href={`tel:${config.contactPhone}`}
                  className="text-[0.9rem] text-white transition-colors hover:text-[#60A5FA]"
                >
                  {config.contactPhone}
                </E>
              </div>
            </div>
          </div>

          {/* Primary Footer Nav */}
          <div className="flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={() => onOpenModal({ type: 'search' })}
              className="cursor-pointer text-[clamp(1.4rem,2.2vw,1.9rem)] font-normal tracking-[-0.025em] text-white transition-all hover:translate-x-1.5 hover:text-[#60A5FA]"
            >
              Residences
            </button>
            <a
              href="#for-partners"
              className="text-[clamp(1.4rem,2.2vw,1.9rem)] font-normal tracking-[-0.025em] text-white transition-all hover:translate-x-1.5 hover:text-[#60A5FA]"
            >
              Owners
            </a>
            <a
              href="#services"
              className="text-[clamp(1.4rem,2.2vw,1.9rem)] font-normal tracking-[-0.025em] text-white transition-all hover:translate-x-1.5 hover:text-[#60A5FA]"
            >
              Services
            </a>
            <a
              href="#why-condotel"
              className="text-[clamp(1.4rem,2.2vw,1.9rem)] font-normal tracking-[-0.025em] text-white transition-all hover:translate-x-1.5 hover:text-[#60A5FA]"
            >
              About Us
            </a>
            <Link
              to="/admin"
              className="text-[clamp(1.4rem,2.2vw,1.9rem)] font-normal tracking-[-0.025em] text-[#60A5FA] transition-all hover:translate-x-1.5 hover:text-white"
            >
              CMS Studio
            </Link>
          </div>

          {/* KEO SOKHENG Portfolio Social Links */}
          <div className="flex flex-col items-start gap-3.5 pt-1">
            <E
              as="a"
              k="footer.github"
              href="https://github.com/KEO-SOKHENG"
              target="_blank"
              rel="noreferrer"
              className="text-[0.92rem] text-[#94A3B8] transition-colors hover:text-white"
            >
              GitHub
            </E>
            <E
              as="a"
              k="footer.telegram"
              href="https://t.me/keosokheng"
              target="_blank"
              rel="noreferrer"
              className="text-[0.92rem] text-[#94A3B8] transition-colors hover:text-white"
            >
              Telegram
            </E>
            <E
              as="a"
              k="footer.linkedin"
              href="https://linkedin.com/in/keosokheng"
              target="_blank"
              rel="noreferrer"
              className="text-[0.92rem] text-[#94A3B8] transition-colors hover:text-white"
            >
              LinkedIn
            </E>
            <a
              href={`mailto:${config.contactEmail}`}
              className="text-[0.92rem] text-[#94A3B8] transition-colors hover:text-white"
            >
              Email
            </a>
          </div>
        </div>

        {/* Monumental CONDOTEL Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-[clamp(2.5rem,5vw,4rem)] flex flex-wrap items-end justify-between gap-6"
        >
          <span className="font-sans text-[clamp(3.2rem,9.5vw,8.2rem)] leading-[0.88] font-extrabold tracking-[-0.045em] text-white select-none">
            CONDOTEL<span className="text-[#2563EB]">.</span>
          </span>
          <div className="flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-[0.76rem] text-slate-300">
            <CondotelLogo dark className="scale-90" />
            <span className="text-white/30">|</span>
            <E k="footer.credit">Crafted by KEO SOKHENG</E>
          </div>
        </motion.div>

        {/* Legal Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-[0.78rem] text-[#94A3B8]">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <a href="#footer" className="hover:text-white">Terms</a>
            <a href="#footer" className="hover:text-white">Privacy Policy</a>
            <a href="#footer" className="hover:text-white">Fair Housing Notice</a>
            <Link to="/admin" className="text-[#60A5FA] hover:text-white">
              Admin CMS
            </Link>
          </div>
          <span className="font-mono text-[0.75rem]">
            © 2026 CONDOTEL · Portfolio Showcase by KEO SOKHENG
          </span>
        </div>
      </div>
    </footer>
  );
}
