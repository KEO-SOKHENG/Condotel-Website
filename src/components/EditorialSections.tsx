import { E } from '../studio/E';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ActiveModal, SiteConfig } from '../types';

interface EditorialSectionsProps {
  config: SiteConfig;
  onOpenModal: (modal: ActiveModal) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const CHEVRONS = [
  {
    src: '/images/chevron-1.jpg',
    alt: 'Condotel architectural advisor looking upward beside modern glass facade',
  },
  {
    src: '/images/chevron-2.jpg',
    alt: 'Sunlit minimalist luxury condotel suite bedroom interior',
  },
  {
    src: '/images/chevron-3.jpg',
    alt: 'Refined contemporary dining and living suite with natural oak and travertine',
  },
  {
    src: '/images/chevron-4.jpg',
    alt: 'Guest overlooking the skyline through a tall architectural window',
  },
];

const STEPS = [
  {
    num: '01',
    strong: 'Speak with a Dedicated Advisor.',
    muted: 'We match you with a hospitality and residential specialist who actually listens.',
  },
  {
    num: '02',
    strong: 'Get Architectural Clarity.',
    muted: 'We align floor plans, yield projections, and neighborhood rhythm to your goals.',
  },
  {
    num: '03',
    strong: 'Move In or Earn Seamlessly.',
    muted: 'We close cleanly and operate your residence with five-star hospitality care.',
  },
];

export function EditorialSections({ config, onOpenModal }: EditorialSectionsProps) {
  return (
    <>
      {/* 3. WHY CONDOTEL */}
      <E as="section" k="sec.why" id="why-condotel" className="bg-[#FAFAF8] py-[clamp(5rem,9.5vw,9.5rem)]">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
          <div className="mb-[clamp(3.5rem,6.5vw,6rem)] grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(180px,34%)_1fr] md:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, ease: EASE }}
            >
              <span className="inline-flex items-center gap-2 font-mono text-[0.8rem] font-medium tracking-wide text-[#2563EB] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                <E k="why.eyebrow">Why Condotel</E>
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.85, delay: 0.08, ease: EASE }}
              className="text-[clamp(1.75rem,3.1vw,2.75rem)] leading-[1.22] font-normal tracking-[-0.025em]"
            >
              <E k="why.strong" className="text-[#0F172A]">{config.whyLeadStrong}</E>{' '}
              <E k="why.muted" className="text-[#64748B]">{config.whyLeadMuted}</E>
            </motion.h2>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.95, ease: EASE }}
            className="aspect-[16/8.5] w-full overflow-hidden border border-[#E8E8E3] shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05)]"
          >
            <E
              as="img"
              k="why.image"
              src="/images/why-aerial.jpg"
              alt="Aerial view of a modern luxury Condotel estate surrounded by greenery and clear blue sky"
              className="h-full w-full object-cover transition-transform duration-1000 hover:scale-[1.03]"
              loading="lazy"
            />
          </motion.div>
        </div>
      </E>

      {/* 4. CHEVRON PHOTO STRIP */}
      <E as="section" k="sec.philosophy" id="philosophy" className="bg-[#FAFAF8] pt-[clamp(2.5rem,5vw,5rem)] pb-[clamp(5rem,9.5vw,9.5rem)]">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="mb-[clamp(3rem,5.5vw,4.75rem)] text-center"
          >
            <h2 className="text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.06] font-normal tracking-[-0.03em]">
              <E k="philosophy.title1" className="text-[#0F172A]">{"This isn’t just"}</E>{' '}
              <E k="philosophy.title2" className="text-[#64748B]">{"a hotel stay."}</E>
            </h2>
          </motion.div>

          <div className="mx-auto mb-[clamp(3rem,5vw,4.5rem)] grid grid-cols-2 gap-y-4 md:grid-cols-4 md:px-[1%]">
            {CHEVRONS.map((item, idx) => (
              <motion.div
                key={item.src}
                initial={{ opacity: 0, x: -34 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, delay: idx * 0.1, ease: EASE }}
                className={`chevron-mask group relative h-[clamp(260px,34vw,490px)] overflow-hidden ${
                  idx > 0 ? 'md:-ml-[6%]' : ''
                }`}
              >
                <E
                  as="img"
                  k={`philosophy.photo${idx + 1}`}
                  src={item.src}
                  alt={item.alt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-107"
                  loading="lazy"
                />
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
            className="mx-auto max-w-[780px] text-center"
          >
            <p className="text-[clamp(1.2rem,1.9vw,1.65rem)] leading-[1.42] tracking-[-0.02em]">
              <E k="philosophy.body1" className="text-[#0F172A]">{"It’s about identity. Freedom. Effortless ownership. You’re not just booking a space."}</E>{' '}
              <E k="philosophy.body2" className="text-[#64748B]">{"You’re investing in alignment. That’s what Condotel delivers."}</E>
            </p>
          </motion.div>
        </div>
      </E>

      {/* 5. HOSPITALITY, REWIRED */}
      <E as="section" k="sec.rewired" id="rewired" className="bg-white py-[clamp(5rem,9.5vw,9.5rem)] border-y border-[#E8E8E3]">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
          <div className="grid grid-cols-1 items-start gap-12 md:grid-cols-[minmax(260px,38%)_1fr] md:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="md:sticky md:top-28"
            >
              <h2 className="text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.06] font-normal tracking-[-0.03em]">
                <E k="rewired.title1" className="block text-[#0F172A]">{"Condotel,"}</E>
                <E k="rewired.title2" className="block text-[#2563EB]">{"Rewired."}</E>
              </h2>
              <div className="mt-9">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => onOpenModal({ type: 'search' })}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#0F172A] px-7 py-3.5 text-[0.92rem] font-medium text-white transition-colors hover:bg-[#2563EB]"
                >
                  <E k="rewired.cta">Start Your Search</E>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </motion.button>
              </div>
            </motion.div>

            <div>
              <div className="mb-5 font-mono text-[0.82rem] font-medium text-[#2563EB] uppercase">
                <E k="rewired.eyebrow">Process:</E>
              </div>
              {STEPS.map((step, idx) => (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.75, delay: idx * 0.1, ease: EASE }}
                  className={`group relative border-t border-[#E8E8E3] py-9 ${
                    idx === STEPS.length - 1 ? 'border-b' : ''
                  }`}
                >
                  <div className="grid grid-cols-[64px_1fr] items-baseline gap-4 transition-transform duration-300 group-hover:translate-x-2">
                    <span className="font-mono text-[0.85rem] font-semibold text-[#2563EB] tabular-nums">
                      {step.num}
                    </span>
                    <p className="text-[clamp(1.35rem,2.35vw,2.05rem)] leading-[1.3] tracking-[-0.025em]">
                      <E k={`rewired.step${idx + 1}.strong`} className="text-[#0F172A]">{step.strong}</E>{' '}
                      <E k={`rewired.step${idx + 1}.muted`} className="text-[#64748B]">{step.muted}</E>
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </E>

      {/* 6. FOR OWNERS & PARTNERS */}
      <E as="section" k="sec.partners" id="for-partners" className="bg-[#FAFAF8] py-[clamp(5rem,9.5vw,9.5rem)]">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-[minmax(220px,36%)_1fr] md:gap-16">
            <div className="flex flex-col justify-between gap-16">
              <span className="inline-flex items-center gap-2 font-mono text-[0.8rem] font-medium text-[#2563EB] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                <E k="partners.eyebrow">For Owners</E>
              </span>
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.9, ease: EASE }}
                className="hidden aspect-[3/4] w-[78%] overflow-hidden border border-[#E8E8E3] md:block"
              >
                <E
                  as="img"
                  k="partners.detail"
                  src="/images/agents-detail.jpg"
                  alt="Architectural detail of a modern limestone and glass Condotel facade"
                  className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
                  loading="lazy"
                />
              </motion.div>
            </div>

            <div className="flex flex-col gap-10">
              <motion.h2
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.8, ease: EASE }}
                className="text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.06] font-normal tracking-[-0.03em]"
              >
                <E k="partners.title1" className="text-[#0F172A]">{"Don’t Just Rent a Stay."}</E>{' '}
                <E k="partners.title2" className="text-[#2563EB]">{"Own the Asset."}</E>
              </motion.h2>

              <motion.div
                initial={{ opacity: 0, y: 28, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
                className="aspect-[16/10] w-full overflow-hidden border border-[#E8E8E3]"
              >
                <E
                  as="img"
                  k="partners.image"
                  src="/images/agents-aerial.jpg"
                  alt="Aerial view of tree-lined luxury Condotel residences in afternoon sunlight"
                  className="h-full w-full object-cover transition-transform duration-1000 hover:scale-[1.03]"
                  loading="lazy"
                />
              </motion.div>

              <p className="max-w-[720px] text-[clamp(1.1rem,1.5vw,1.38rem)] leading-[1.5] tracking-[-0.015em]">
                <E k="partners.body1" className="text-[#0F172A]">{"At Condotel, owners enjoy private architectural residences paired with managed hotel revenue."}</E>{' '}
                <E k="partners.body2" className="text-[#64748B]">{"Through transparent yield reporting, bespoke concierge operations, and real-time CMS-driven listing visibility, we empower owners to build lasting equity with zero operational stress."}</E>
              </p>

              <div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => onOpenModal({ type: 'contact', topic: 'Owner Partnership' })}
                  className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#2563EB] px-7 py-3.5 text-[0.92rem] font-medium text-white shadow-[0_0_25px_-5px_rgba(37,99,235,0.45)] transition-colors hover:bg-[#1D4ED8]"
                >
                  <E k="partners.cta">Become a Condotel Owner</E>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </E>
    </>
  );
}
