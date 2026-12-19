import { E } from '../studio/E';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ActiveModal, Article } from '../types';

interface BlogAndBannerProps {
  articles: Article[];
  onOpenModal: (modal: ActiveModal) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const NEIGHBORHOODS = [
  {
    state: 'New York',
    areas: ['Williamsburg', 'Astoria', 'Chelsea', 'Upper West Side'],
  },
  {
    state: 'New Jersey',
    areas: ['Hoboken', 'Downtown Jersey City', 'Weehawken'],
  },
  {
    state: 'Connecticut',
    areas: ['West Hartford', 'Hartford’s West End', 'Glastonbury'],
  },
];

export function BlogAndBanner({ articles, onOpenModal }: BlogAndBannerProps) {
  return (
    <>
      {/* 10. BLOG & MARKET BRIEFINGS */}
      <E as="section" k="sec.blog" id="blog" className="bg-[#F4F4F0] py-[clamp(5rem,9.5vw,9.5rem)]">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
          <div className="mb-[clamp(3rem,5.5vw,4.75rem)] grid grid-cols-1 items-end gap-10 md:grid-cols-2 md:gap-20">
            <motion.h2
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.06] font-normal tracking-[-0.03em]"
            >
              <E k="blog.title1" className="block text-[#0F172A]">{"Journal"}</E>
              <E k="blog.title2" className="block text-[#64748B]">{"& Briefings"}</E>
            </motion.h2>

            <div className="flex flex-col items-start gap-6">
              <E as="p" k="blog.intro" className="max-w-[460px] text-[clamp(1.05rem,1.45vw,1.25rem)] text-[#475569]">{"Architectural insights, condotel yield reports, and neighborhood guides curated by our advisory studio."}</E>
              {articles[0] && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => onOpenModal({ type: 'article', article: articles[0] })}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#0F172A] px-7 py-3.5 text-[0.92rem] font-medium text-white transition-colors hover:bg-[#2563EB]"
                >
                  <E k="blog.cta">Read Latest Briefing</E>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </motion.button>
              )}
            </div>
          </div>

          <div className="border-t border-[#E8E8E3]">
            {articles.map((article, idx) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, delay: idx * 0.08, ease: EASE }}
                className="group grid grid-cols-1 items-center gap-8 border-b border-[#E8E8E3] py-[clamp(2.25rem,4vw,3.5rem)] md:grid-cols-[44%_1fr] md:gap-16"
              >
                <div className="flex flex-col items-start gap-4">
                  <time className="font-mono text-[0.8rem] text-[#2563EB] tabular-nums" dateTime={article.date}>
                    {article.date}
                  </time>
                  <E as="h3" k={`article.${article.id}.title`} className="text-[clamp(1.45rem,2.3vw,2rem)] leading-[1.2] font-medium tracking-[-0.025em] text-[#0F172A]">
                    {article.title}
                  </E>
                  <E as="p" k={`article.${article.id}.excerpt`} className="text-[0.96rem] leading-[1.55] text-[#475569]">{article.excerpt}</E>
                  <button
                    type="button"
                    onClick={() => onOpenModal({ type: 'article', article })}
                    className="mt-1 inline-flex cursor-pointer items-center gap-1.5 border-b border-[#0F172A] pb-0.5 text-[0.92rem] font-medium text-[#0F172A] transition-all hover:gap-2.5 hover:border-[#2563EB] hover:text-[#2563EB]"
                  >
                    <span>Read More</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="aspect-[16/10] overflow-hidden border border-[#E8E8E3]">
                  <E
                    as="img"
                    k={`article.${article.id}.image`}
                    src={article.image}
                    alt={article.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    loading="lazy"
                  />
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </E>

      {/* 11. FULL-BLEED LIFESTYLE BANNER CTA */}
      <E as="section" k="sec.cta" className="relative flex min-h-[clamp(480px,68vh,720px)] items-center justify-center overflow-hidden px-5 py-20 text-center md:px-10">
        <div className="absolute inset-0 z-[1]">
          <E
            as="img"
            k="cta.image"
            src="/images/cta-family.jpg"
            alt="Smiling family relaxing together on a linen sofa in a sunlit modern Condotel living room"
            className="h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.58)_0%,rgba(15,23,42,0.82)_100%)]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="relative z-[2] flex max-w-[820px] flex-col items-center gap-9"
        >
          <h2 className="text-[clamp(2.6rem,5.2vw,4.6rem)] leading-[1.06] font-normal tracking-[-0.03em]">
            <E k="cta.title1" className="text-white">{"Your Space."}</E>{' '}
            <E k="cta.title2" className="text-[#BFDBFE]">{"Elevated by Condotel."}</E>
          </h2>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => onOpenModal({ type: 'contact', topic: 'Let’s Get Started' })}
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#2563EB] px-7 py-3.5 text-[0.92rem] font-medium text-white shadow-[0_0_30px_-5px_rgba(37,99,235,0.6)] transition-colors hover:bg-[#1D4ED8]"
          >
            <E k="cta.button">Let’s Get Started</E>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </motion.button>
        </motion.div>
      </E>

      {/* 12. FEATURED LOCATIONS */}
      <E as="section" k="sec.neighborhoods" id="neighborhoods" className="bg-[#FAFAF8] py-[clamp(4rem,7vw,6.5rem)]">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E8E8E3] pb-8">
            <E as="h2" k="neighborhoods.title" className="text-[clamp(1.35rem,2.2vw,1.85rem)] font-normal tracking-[-0.02em] text-[#0F172A]">{"Featured Condotel locations across the region"}</E>
            <button
              type="button"
              onClick={() => onOpenModal({ type: 'search' })}
              className="inline-flex cursor-pointer items-center gap-1.5 border-b border-[#0F172A] pb-0.5 text-[0.92rem] font-medium text-[#0F172A] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
            >
              <E k="neighborhoods.cta">Explore all locations</E>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {NEIGHBORHOODS.map((group) => (
              <div key={group.state}>
                <h3 className="mb-4 font-mono text-[0.82rem] font-semibold text-[#2563EB] uppercase">
                  {group.state}
                </h3>
                <ul className="flex flex-col gap-3">
                  {group.areas.map((area) => (
                    <li key={area}>
                      <button
                        type="button"
                        onClick={() => onOpenModal({ type: 'search', neighborhood: area })}
                        className="cursor-pointer border-b border-[#0F172A]/20 pb-0.5 text-[1rem] text-[#0F172A] transition-all hover:border-[#2563EB] hover:text-[#2563EB]"
                      >
                        {area}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </E>
    </>
  );
}
