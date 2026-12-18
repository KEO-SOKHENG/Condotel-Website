import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { EditorialSections } from '../components/EditorialSections';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { ServicesAndSupport } from '../components/ServicesAndSupport';
import { BlogAndBanner } from '../components/BlogAndBanner';
import { Footer } from '../components/Footer';
import { Modals } from '../components/Modals';
import {
  FALLBACK_ARTICLES,
  FALLBACK_SITE_CONFIG,
  FALLBACK_TESTIMONIALS,
  fetchArticles,
  fetchSiteConfig,
  fetchTestimonials,
} from '../services/api';
import type { ActiveModal, Article, SiteConfig, Testimonial } from '../types';

export function HomePage() {
  const [modal, setModal] = useState<ActiveModal>({ type: 'none' });
  const [config, setConfig] = useState<SiteConfig>(FALLBACK_SITE_CONFIG);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(FALLBACK_TESTIMONIALS);
  const [articles, setArticles] = useState<Article[]>(FALLBACK_ARTICLES);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    fetchSiteConfig().then(setConfig);
    fetchTestimonials().then(setTestimonials);
    fetchArticles().then(setArticles);
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#FAFAF8] text-[#0F172A]">
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 right-0 left-0 z-[120] h-[2px] origin-left bg-[#2563EB]"
        aria-hidden="true"
      />

      <Navbar onOpenModal={setModal} />

      <main>
        <HeroSection config={config} onOpenModal={setModal} />
        <EditorialSections config={config} onOpenModal={setModal} />
        <TestimonialsSection testimonials={testimonials} />
        <ServicesAndSupport onOpenModal={setModal} />
        <BlogAndBanner articles={articles} onOpenModal={setModal} />
      </main>

      <Footer config={config} onOpenModal={setModal} />

      <Modals modal={modal} onClose={() => setModal({ type: 'none' })} />
    </div>
  );
}
