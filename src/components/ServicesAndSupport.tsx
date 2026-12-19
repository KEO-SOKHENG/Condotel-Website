import { E } from '../studio/E';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ActiveModal } from '../types';

interface ServicesAndSupportProps {
  onOpenModal: (modal: ActiveModal) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const SERVICES = [
  {
    num: '01',
    label: 'Condotel',
    topic: 'Acquire a Condotel Suite',
    desc: 'Own turnkey architectural residences managed with five-star hospitality standards — engineered for personal stays and reliable rental yield.',
  },
  {
    num: '02',
    label: 'Buy',
    topic: 'Buy a Residence',
    desc: 'Hyper-local valuation data, off-market access, and calm negotiation across premier urban lofts and skyline penthouses.',
  },
  {
    num: '03',
    label: 'Stay',
    topic: 'Extended Condotel Stay',
    desc: 'Flexible monthly and seasonal leases in design-forward residences with concierge, wellness amenities, and effortless move-in.',
  },
];

const SUPPORT_CARDS = [
  {
    title: 'Hospitality Financing',
    topic: 'Hospitality Financing',
    desc: 'Competitive rates, tailored jumbo structures, and transparent pre-approvals built for condotel and urban acquisitions.',
    image: '/images/service-mortgage.jpg',
    alt: 'Warm architectural residential facade with tall arched windows',
  },
  {
    title: 'Turnkey Management',
    topic: 'Turnkey Management',
    desc: 'White-glove guest hospitality, preventative maintenance, and live owner reporting through our Condotel platform.',
    image: '/images/service-management.jpg',
    alt: 'Sunset skyline framed through a modern concrete terrace arch',
  },
  {
    title: 'Architecture & Development',
    topic: 'Architecture & Development',
    desc: 'End-to-end feasibility, interior positioning, and sell-out strategy for boutique condotels and luxury developments.',
    image: '/images/service-development.jpg',
    alt: 'Couple overlooking a luxury modern Condotel development at golden hour',
  },
];

export function ServicesAndSupport({ onOpenModal }: ServicesAndSupportProps) {
  return (
    <>
      {/* 8. DARK SLATE-NAVY MONUMENTAL SERVICES LIST */}
      <E as="section" k="sec.services" id="services" className="bg-[#0F172A] pt-[clamp(5rem,9.5vw,9.5rem)] pb-[clamp(3.5rem,6vw,5.5rem)] text-white">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
          <div className="mb-[clamp(3rem,6vw,5.5rem)] grid grid-cols-1 items-start gap-8 md:grid-cols-[minmax(180px,34%)_1fr] md:gap-16">
            <span className="inline-flex items-center gap-2 font-mono text-[0.8rem] font-medium text-[#60A5FA] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              <E k="services.eyebrow">Services</E>
            </span>
            <motion.h2
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.06] font-normal tracking-[-0.03em]"
            >
              <E k="services.title1" className="block text-white">{"How Condotel"}</E>
              <E k="services.title2" className="block text-[#94A3B8]">{"Moves With You"}</E>
            </motion.h2>
          </div>

          <div className="border-t border-white/15">
            {SERVICES.map((item, idx) => (
              <motion.button
                key={item.label}
                type="button"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.75, delay: idx * 0.08, ease: EASE }}
                onClick={() => onOpenModal({ type: 'contact', topic: item.topic })}
                className="group grid w-full cursor-pointer grid-cols-1 items-center gap-6 border-b border-white/15 py-[clamp(2rem,3.8vw,3.4rem)] text-left transition-all duration-300 hover:bg-white/[0.03] hover:pl-4 md:grid-cols-[minmax(260px,44%)_1fr]"
              >
                <div className="flex items-start gap-5">
                  <span className="mt-0.5 inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full border border-white/30 font-mono text-[0.78rem] text-[#93C5FD] transition-colors duration-300 group-hover:border-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white">
                    {item.num}
                  </span>
                  <E as="p" k={`services.item${idx + 1}.desc`} className="max-w-[420px] text-[0.98rem] leading-[1.55] text-slate-300">
                    {item.desc}
                  </E>
                </div>

                <div className="md:pr-2 md:text-right">
                  <E as="span" k={`services.item${idx + 1}.label`} className="inline-block text-[clamp(3.6rem,8.4vw,8rem)] leading-[0.95] font-light tracking-[-0.04em] text-white transition-all duration-500 ease-out group-hover:-translate-x-3.5 group-hover:text-[#93C5FD]">
                    {item.label}
                  </E>
                </div>
              </motion.button>
            ))}
          </div>

          <div className="mt-[clamp(3rem,5vw,4.5rem)] flex flex-wrap items-center justify-between gap-8">
            <p className="max-w-[600px] text-[clamp(1.05rem,1.45vw,1.28rem)]">
              <E k="services.ask1" className="text-white">{"Ready for a clearer move?"}</E>{' '}
              <E k="services.ask2" className="text-[#94A3B8]">{"Tell us your target city or yield goal and we’ll connect you with an advisor today."}</E>
            </p>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onOpenModal({ type: 'contact', topic: 'Get Started with Condotel' })}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#3B82F6]/60 bg-[#2563EB]/15 px-7 py-3.5 text-[0.92rem] font-medium text-white transition-all hover:border-[#2563EB] hover:bg-[#2563EB]"
            >
              <E k="services.cta">Get Started with Condotel</E>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>
          </div>
        </div>
      </E>

      {/* 9. SUPPORT BEYOND OWNERSHIP */}
      <E as="section" k="sec.support" id="support" className="bg-[#0F172A] pt-[clamp(3.5rem,6vw,5.5rem)] pb-[clamp(5rem,9.5vw,9.5rem)] text-white">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
          <div className="mb-[clamp(3rem,5.5vw,4.75rem)] grid grid-cols-1 items-end gap-10 md:grid-cols-2 md:gap-20">
            <motion.h2
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, ease: EASE }}
              className="text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.06] font-normal tracking-[-0.03em]"
            >
              <E k="support.title1" className="block text-white">{"Support Beyond"}</E>
              <E k="support.title2" className="block text-[#94A3B8]">{"Buying and Staying"}</E>
            </motion.h2>

            <div className="flex flex-col items-start gap-7">
              <p className="text-[clamp(1.05rem,1.45vw,1.3rem)] leading-[1.5]">
                <E k="support.body1" className="text-white">{"Hospitality markets never stand still — and neither do we."}</E>{' '}
                <E k="support.body2" className="text-[#94A3B8]">{"From tailored financing to white-glove guest operations and architectural advisory, Condotel stays beside you long after closing day."}</E>
              </p>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => onOpenModal({ type: 'contact', topic: 'Advisory Services' })}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[0.92rem] font-medium text-[#0F172A] transition-colors hover:bg-[#DBEAFE] hover:text-[#1D4ED8]"
              >
                <E k="support.cta">Discover Our Services</E>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SUPPORT_CARDS.map((card, idx) => (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, delay: idx * 0.1, ease: EASE }}
                className="group relative aspect-[3/4.15] overflow-hidden border border-white/10 bg-[#1E293B]"
              >
                <E
                  as="img"
                  k={`support.card${idx + 1}.image`}
                  src={card.image}
                  alt={card.alt}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-106"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/78 via-[#0F172A]/28 to-[#0F172A]/85" />

                <div className="relative z-10 flex h-full flex-col items-start justify-between p-[clamp(1.5rem,2.6vw,2.35rem)]">
                  <div>
                    <E as="h3" k={`support.card${idx + 1}.title`} className="mb-3 text-[clamp(1.35rem,1.9vw,1.7rem)] leading-[1.18] font-medium tracking-[-0.02em] text-white">
                      {card.title}
                    </E>
                    <E as="p" k={`support.card${idx + 1}.desc`} className="max-w-[300px] text-[0.92rem] leading-[1.5] text-slate-200/90">
                      {card.desc}
                    </E>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenModal({ type: 'contact', topic: card.topic })}
                    className="group/btn inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/45 bg-white/12 px-5 py-2.5 text-[0.86rem] font-medium text-white backdrop-blur-md transition-all hover:border-[#2563EB] hover:bg-[#2563EB]"
                  >
                    <E k={`support.card${idx + 1}.cta`}>Learn More</E>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </E>
    </>
  );
}
