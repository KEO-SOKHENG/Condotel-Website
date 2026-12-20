import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

// Scroll feel: lower values are slower.
const SCROLL_SPEED = 0.7; // distance per mouse-wheel notch
const SCROLL_EASE = 0.07; // how quickly the page catches up

// Everything that reveals on scroll. The hero is left out: it has its own scroll effect.
const TARGETS = ['h1', 'h2', 'h3', 'h4', 'p', 'li', 'img', 'button', 'article', 'blockquote']
  .flatMap((tag) => [`main > section:not(:first-child) ${tag}`, `footer ${tag}`])
  .join(',');

export function useScrollMotion(enabled: boolean) {
  useEffect(() => {
    if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      allowNestedScroll: true,
      lerp: SCROLL_EASE,
      wheelMultiplier: SCROLL_SPEED,
    });

    // Popups and 3D tours lock the page with body overflow: hidden.
    const lock = new MutationObserver(() => {
      if (document.body.style.overflow === 'hidden') lenis.stop();
      else lenis.start();
    });
    lock.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    const animations = new Map<Element, Animation>();

    // Hold the element at its hidden first frame. `from` is -1 above the screen, 1 below.
    // Uses the Web Animations API so React styles and hover effects stay untouched.
    const arm = (el: Element, from: number) => {
      animations.get(el)?.cancel();
      const hidden: Keyframe =
        el.tagName === 'IMG'
          ? { opacity: 0, scale: '1.14' }
          : { opacity: 0, translate: `0 ${from * 44}px`, scale: '0.96' };
      const shown: Keyframe =
        el.tagName === 'IMG' ? { opacity: 1, scale: '1' } : { opacity: 1, translate: '0 0', scale: '1' };
      const animation = el.animate([hidden, shown], {
        duration: el.tagName === 'IMG' ? 1400 : 1000,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'backwards',
      });
      animation.pause();
      animations.set(el, animation);
    };

    const enter = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, order) => {
            const animation = animations.get(entry.target);
            if (animation?.playState !== 'paused') return;
            animation.effect?.updateTiming({ delay: Math.min(order * 80, 480) });
            animation.play();
          });
      },
      { threshold: 0.1 },
    );

    // Reset only once well off screen, so it can play again on the way back.
    const leave = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) continue;
          arm(entry.target, entry.boundingClientRect.top < 0 ? -1 : 1);
          // Re-observe so `enter` reports it again next time.
          enter.unobserve(entry.target);
          enter.observe(entry.target);
        }
      },
      { rootMargin: '120px 0px' },
    );

    const register = () => {
      document.querySelectorAll(TARGETS).forEach((el) => {
        if (animations.has(el)) return;
        arm(el, 1);
        enter.observe(el);
        leave.observe(el);
      });
    };
    register();
    const added = new MutationObserver(register);
    added.observe(document.getElementById('top') ?? document.body, { childList: true, subtree: true });

    return () => {
      added.disconnect();
      lock.disconnect();
      enter.disconnect();
      leave.disconnect();
      animations.forEach((animation) => animation.cancel());
      lenis.destroy();
    };
  }, [enabled]);
}
