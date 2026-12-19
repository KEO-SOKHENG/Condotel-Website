import { E, useStudio } from '../studio/E';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Testimonial } from '../types';

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const [active, setActive] = useState(0);
  const { editable } = useStudio();

  useEffect(() => {
    if (editable || testimonials.length <= 1) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [editable, testimonials.length]);

  const safeIndex = active < testimonials.length ? active : 0;
  const current = testimonials[safeIndex] ?? testimonials[0];
  if (!current) return null;

  return (
    <E as="section" k="sec.testimonials" id="testimonials" className="bg-[#F4F4F0] py-[clamp(5rem,9.5vw,9.5rem)]">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
        <motion.h2
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mb-[clamp(2.5rem,5vw,4.25rem)] text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.06] font-normal tracking-[-0.03em]"
        >
          <E k="testimonials.title1" className="text-[#0F172A]">{"Don’t Take"}</E>{' '}
          <E k="testimonials.title2" className="text-[#64748B]">{"Our Word for It."}</E>
        </motion.h2>

        <div className="grid grid-cols-1 items-stretch gap-10 md:grid-cols-2 md:gap-20">
          <div className="aspect-[4/4.8] overflow-hidden border border-[#E8E8E3]">
            <E
              as="img"
              k="testimonials.image"
              src="/images/testimonial-portrait.jpg"
              alt="Smiling Condotel clients on a classic city street"
              className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              loading="lazy"
            />
          </div>

          <div className="flex flex-col">
            <div className="mb-7 h-px w-full bg-[#0F172A]" />

            <div className="mb-10 flex items-center justify-between md:mb-14">
              <div className="flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Client Testimonials">
                {testimonials.map((item, idx) => {
                  const isCurrent = idx === safeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => setActive(idx)}
                      className={`inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border font-mono text-[0.82rem] font-medium transition-all ${
                        isCurrent
                          ? 'border-[#2563EB] bg-[#2563EB] text-white shadow-[0_0_18px_-4px_rgba(37,99,235,0.5)]'
                          : 'border-[#D5D5CF] bg-white text-[#64748B] hover:border-[#0F172A] hover:text-[#0F172A]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <span
                className="translate-y-4 font-serif text-[5rem] leading-[0.5] text-[#2563EB] select-none"
                aria-hidden="true"
              >
                ”
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-1 flex-col justify-between gap-10"
                >
                  <E as="blockquote" k={`testimonial.${current.id}.quote`} className="font-serif text-[clamp(1.3rem,2.05vw,1.78rem)] leading-[1.48] font-normal text-[#0F172A]">
                    {current.quote}
                  </E>

                  <div className="flex items-center gap-3 font-mono text-[0.85rem] font-semibold tracking-[0.14em] text-[#0F172A] uppercase">
                    <E k={`testimonial.${current.id}.author`}>{current.author}</E>
                    <span className="text-[#94A3B8]" aria-hidden="true">/</span>
                    <span className="tracking-[0.12em] text-[#2563EB]" aria-label={`${current.rating} out of 5 stars`}>
                      {'★'.repeat(current.rating)}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </E>
  );
}
