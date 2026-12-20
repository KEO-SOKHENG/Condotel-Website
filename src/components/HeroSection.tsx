import { E } from '../studio/E';
import { useRef, useState } from 'react';
import { FlyInTour } from './FlyInTour';
import { HeroNightAtmosphere } from './HeroNightAtmosphere';
import { FIRST_FRAME, TOUR_VIDEO, TOWER_PICTURE, CLOUD_PICTURE, CLOUD_TOP, CLOUD_HEIGHT } from './heroFrame';
import { animate, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ActiveModal, SiteConfig } from '../types';

// Scroll progress at which the picture has reached its bottom.
const PAN_END = 0.85;

interface HeroSectionProps {
  config: SiteConfig;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenModal: (modal: ActiveModal) => void;
}

export function HeroSection({ config, isDark, onToggleTheme, onOpenModal }: HeroSectionProps) {
  const trackRef = useRef<HTMLElement>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const warmed = useRef(false);
  const warmUpTour = () => {
    if (warmed.current) return;
    warmed.current = true;
    new Image().src = FIRST_FRAME;
    const video = document.createElement('video');
    video.preload = 'auto';
    video.src = TOUR_VIDEO;
  };
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // A function, not input/output ranges: framer hands ranged opacity to the browser's scroll
  // timeline, which fades over the wrong stretch of this track.
  const textOpacity = useTransform(scrollYProgress, (progress) => Math.max(1 - progress / 0.45, 0));
  const textY = useTransform(scrollYProgress, [0, 0.45], [0, -80]);
  // From the top of the picture to its bottom. The % is of the picture's own height.
  const panY = useTransform(scrollYProgress, (progress) => {
    const pan = Math.min(progress / PAN_END, 1) * 100;
    return `calc(${pan}vh - ${pan}%)`;
  });

  const reducedMotion = useReducedMotion();
  // The video starts on the top of the picture, so scroll back there before playing it.
  const startTour = () => {
    warmUpTour();
    const top = trackRef.current?.offsetTop ?? 0;
    const distance = window.scrollY - top;
    if (distance <= 1) return setTourOpen(true);
    animate(window.scrollY, top, {
      duration: reducedMotion ? 0 : 0.5 + 0.8 * Math.min(distance / window.innerHeight, 1),
      ease: 'easeInOut',
      onUpdate: (top) => window.scrollTo({ top, behavior: 'instant' }),
      onComplete: () => setTourOpen(true),
    });
  };

  return (
    <E as="section" k="sec.hero" ref={trackRef} className="relative h-[200vh] bg-[#FAFAF8]">
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-start overflow-hidden pt-[clamp(6rem,10.5vh,8.25rem)]">
        {/* The whole tower: scrolling shows its upper part first, then its lower part */}
        <motion.div
          style={{ x: '-50%', y: panY }}
          className="absolute top-0 left-[50vw] z-[1] w-[calc(1.5*max(100vw,175vh))]"
        >
          <E
            as="img"
            k="hero.image"
            src={TOWER_PICTURE}
            alt="Brick-and-glass Condotel tower with planted terraces at dusk"
            className={`block h-auto w-full max-w-none transition-[filter] duration-1000 ease-out ${
              isDark ? 'brightness-[0.84] contrast-[1.06] saturate-[0.86]' : 'brightness-100 contrast-100 saturate-100'
            }`}
          />
          <HeroNightAtmosphere isDark={isDark} onToggleTheme={onToggleTheme} />
          {/* Drifts while the pointer is over it, and stays where it got to. */}
          <div
            className={`hero-cloud pointer-events-none absolute inset-x-0 z-[6] transition-opacity duration-1000 ${
              isDark ? 'opacity-35 brightness-50' : 'opacity-100'
            }`}
            style={{ top: `${CLOUD_TOP}%`, height: `${CLOUD_HEIGHT}%` }}
          >
            <img src={CLOUD_PICTURE} alt="" className="pointer-events-none h-full w-full max-w-none" />
          </div>
        </motion.div>

        {/* Hero Copy Block */}
        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="pointer-events-none relative z-[4] max-w-[1080px] px-5 text-center md:px-10"
        >
          <E
            as={motion.h1}
            k="hero.title"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 text-[clamp(2.8rem,7.2vw,6.25rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-white [text-shadow:0_4px_28px_rgba(2,12,32,0.45)]"
          >
            {config.heroTitle}
          </E>
        </motion.div>

        {/* Glass call to action at the foot of the hero, */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[6vh] z-[8] flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onPointerEnter={warmUpTour}
              onFocus={warmUpTour}
              onClick={startTour}
              className="group pointer-events-auto inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/70 bg-white/15 px-8 py-4 text-[0.95rem] font-semibold text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.5)] backdrop-blur-xl backdrop-saturate-150 transition-colors hover:bg-white/30"
            >
              <E k="hero.cta">{config.heroCtaLabel}</E>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>
          </motion.div>
        </div>
      </div>

      {tourOpen && (
        <FlyInTour
          onClose={() => setTourOpen(false)}
          onBrowse={() => {
            setTourOpen(false);
            onOpenModal({ type: 'search' });
          }}
        />
      )}
    </E>
  );
}
