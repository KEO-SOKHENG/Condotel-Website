import { E } from '../studio/E';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CondotelLogo } from './Logo';
import type { ActiveModal, SiteConfig } from '../types';

interface HeroSectionProps {
  config: SiteConfig;
  onOpenModal: (modal: ActiveModal) => void;
}

export function HeroSection({ config, onOpenModal }: HeroSectionProps) {
  const trackRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const textOpacity = useTransform(scrollYProgress, [0, 0.45], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 0.45], [0, -80]);

  const buildingY = useTransform(scrollYProgress, [0, 1], ['0%', '-15%']);
  const buildingScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  const outlineOpacity = useTransform(scrollYProgress, [0.18, 0.5, 0.78, 1], [0, 1, 1, 0]);
  const outlineScale = useTransform(scrollYProgress, [0.18, 0.55], [0.92, 1]);

  const cloudY = useTransform(scrollYProgress, [0, 1], [0, -45]);

  return (
    <E as="section" k="sec.hero" ref={trackRef} className="relative h-[190vh] bg-[#FAFAF8]">
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-start overflow-hidden pt-[clamp(6rem,10.5vh,8.25rem)]">
        {/* Portfolio-Tinted Sky Backdrop */}
        <div className="hero-sky-bg absolute inset-0 z-[1]" aria-hidden="true" />

        {/* Back Drifting Clouds */}
        <div className="pointer-events-none absolute inset-0 z-[2]" aria-hidden="true">
          <div className="cloud-puff-1 absolute top-[12%] -left-[10%] h-[28vw] w-[55vw] rounded-full" />
          <div className="cloud-puff-2 absolute top-[18%] -right-[14%] h-[30vw] w-[60vw] rounded-full" />
          <div className="cloud-puff-3 absolute bottom-[12%] left-[12%] h-[32vw] w-[75vw] rounded-full opacity-75" />
        </div>

        {/* Hero Copy Block */}
        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="relative z-[4] max-w-[1080px] px-5 text-center md:px-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#2563EB]/20 bg-white/75 px-3.5 py-1 font-mono text-[0.75rem] font-medium text-[#2563EB] backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
            <E k="hero.badge">CONDOTEL COLLECTION · BY KEO SOKHENG</E>
          </motion.div>

          <E
            as={motion.h1}
            k="hero.title"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 text-[clamp(2.8rem,7.2vw,6.25rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-[#0F172A]"
          >
            {config.heroTitle}
          </E>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mb-7 text-[clamp(1rem,1.45vw,1.3rem)] tracking-[-0.015em]"
          >
            <E k="hero.lead" className="font-medium text-[#0F172A]">{config.heroSubtitleLead}</E>{' '}
            <E k="hero.rest" className="text-[#475569]">{config.heroSubtitleRest}</E>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onOpenModal({ type: 'search' })}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#0F172A] px-7 py-3.5 text-[0.92rem] font-medium text-white shadow-[0_14px_30px_-6px_rgba(15,23,42,0.28)] transition-colors hover:bg-[#2563EB]"
            >
              <E k="hero.cta">{config.heroCtaLabel}</E>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Subtle Atmospheric Wisps */}
        <motion.div
          style={{ y: cloudY }}
          className="pointer-events-none absolute inset-0 z-[5]"
          aria-hidden="true"
        >
          <div className="cloud-wisp absolute top-[14vh] left-[2vw] h-[11vw] w-[24vw] rounded-full" />
          <div className="cloud-wisp absolute top-[16vh] right-[2vw] h-[12vw] w-[26vw] rounded-full" />
        </motion.div>

        {/* Rising Architectural Building + Hollow Outline CONDOTEL Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: 54, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ y: buildingY, scale: buildingScale }}
          className="absolute -bottom-[6vh] left-1/2 z-[3] flex h-[58vh] w-[min(1020px,92vw)] -translate-x-1/2 items-end justify-center"
        >
          <E
            as="img"
            k="hero.image"
            src="/images/hero-building.jpg"
            alt="Modern brick-and-glass luxury Condotel tower rising through atmospheric clouds"
            className="hero-building-mask h-full w-full object-cover object-[center_22%] contrast-[1.03]"
          />

          <motion.div
            style={{ opacity: outlineOpacity, scale: outlineScale }}
            className="pointer-events-none absolute inset-0 z-[6] flex flex-col items-center justify-center gap-2"
            aria-hidden="true"
          >
            <CondotelLogo variant="outline" className="drop-shadow-[0_8px_24px_rgba(15,23,42,0.35)]" />
            <span className="font-mono text-[clamp(0.72rem,1.15vw,0.92rem)] font-medium tracking-[0.42em] text-white/95 drop-shadow-[0_2px_12px_rgba(15,23,42,0.35)]">
              RESIDENCES &amp; HOSPITALITY
            </span>
          </motion.div>
        </motion.div>

        {/* Seamless Bottom Transition to Portfolio Surface #FAFAF8 */}
        <div
          className="pointer-events-none absolute bottom-0 left-0 z-[7] h-[24vh] w-full bg-gradient-to-b from-[#FAFAF8]/0 via-[#FAFAF8]/85 to-[#FAFAF8]"
          aria-hidden="true"
        />
      </div>
    </E>
  );
}
