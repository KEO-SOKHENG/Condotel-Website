import { E, useStudio } from '../studio/E';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, type MotionStyle } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { GlassSurface, UnifiedGlassSurface, type GlassTone } from './GlassSurface';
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

/** The bar is always long and see-through this close to the top of the page (px). */
const TOP_ZONE = 40;
/** A scroll of at least this far, up or down, opens the bar (px). */
const MIN_TRAVEL = 16;
/** Scrolling on further than this closes it again (px). */
const FAR = 1200;
/** After standing still this long, the next scroll counts as a new one (ms). */
const PAUSE = 500;
/** A bar opened by a short scroll closes again this long after the page stands still (ms). */
const IDLE_DELAY = 1000;
/** The mouse opens the short bar by moving this far on it (px) and staying a moment (ms). */
const MOUSE_TRAVEL = 10;
const OPEN_DELAY = 60;
/** A bar opened by the mouse closes again this long after the mouse has left it (ms). */
const CLOSE_DELAY = 300;
/** Width, steady height, and bottom corner radius of the attached T-shaped dropdown tab (px). */
const TAB_WIDTH = 256;
const TAB_HEIGHT = 148;
const TAB_RADIUS = 28;

/** The bar follows the scroll calmly, but answers the mouse at once. */
const CALM = { type: 'spring', stiffness: 120, damping: 22 } as const;
const QUICK = { type: 'spring', stiffness: 420, damping: 41 } as const;
const TAB_OPEN_SPRING = { type: 'spring', stiffness: 520, damping: 36, mass: 0.65 } as const;
const TAB_SLIDE_SPRING = { type: 'spring', stiffness: 760, damping: 44, mass: 0.55 } as const;

/** Smaller screens have no links in the bar, only the menu button. */
const HAS_LINKS = window.matchMedia('(min-width: 64rem)');
const NO_MOUSE = window.matchMedia('(hover: none)');

/**
 * Folds one link towards the middle link (place 0) when the bar closes:
 * the outer links leave first and come back last, so the logo never runs over them.
 */
const fold = (place: number) =>
  ({ '--gone': 0.3 + Math.abs(place) * 0.16, '--pull': `${place * -16}px` }) as CSSProperties;

/** Is the section behind the bar dark? Reads its real colour, so it also follows colours changed in the Studio. */
function isOverDark(bar: HTMLElement): boolean {
  const { left, top, width, height } = bar.getBoundingClientRect();
  const section = document
    .elementsFromPoint(left + width / 2, top + height / 2)
    .find((element) => element.matches('section, footer'));
  if (!section) return false;
  const [r, g, b, alpha = 1] = (getComputedStyle(section).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
  return alpha > 0 && 0.2126 * r + 0.7152 * g + 0.0722 * b < 110;
}

/**
 * Builds one continuous SVG path for the unified pill + attached bottom T-tab silhouette:
 * - When tabH === 0: a clean horizontal stadium pill.
 * - When tabH > 0: the exact pill with a seamlessly attached, narrower rounded-bottom tab.
 */
function buildUnifiedNavPath(barW: number, barH: number, tabX: number, tabW: number, tabH: number): string {
  const w = Math.max(barW, barH);
  const h = Math.max(barH, 2);
  const r = h / 2;

  if (tabH <= 0.5 || tabW <= 0) {
    return [
      `M ${r} 0`,
      `H ${w - r}`,
      `A ${r} ${r} 0 0 1 ${w - r} ${h}`,
      `H ${r}`,
      `A ${r} ${r} 0 0 1 ${r} 0`,
      'Z',
    ].join(' ');
  }

  // Clamp tab strictly inside the straight horizontal bottom segment of the pill
  const safeLeft = Math.max(r + 6, Math.min(tabX, w - r - tabW - 6));
  const safeRight = Math.min(w - r - 6, safeLeft + tabW);
  const actualTabW = Math.max(0, safeRight - safeLeft);
  const tr = Math.min(TAB_RADIUS, tabH * 0.5, actualTabW * 0.5);
  const bottomY = h + tabH;

  return [
    `M ${r} 0`,
    `H ${w - r}`,
    `A ${r} ${r} 0 0 1 ${w - r} ${h}`,
    `H ${safeRight}`,
    `V ${bottomY - tr}`,
    `A ${tr} ${tr} 0 0 1 ${safeRight - tr} ${bottomY}`,
    `H ${safeLeft + tr}`,
    `A ${tr} ${tr} 0 0 1 ${safeLeft} ${bottomY - tr}`,
    `V ${h}`,
    `H ${r}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    'Z',
  ].join(' ');
}

export function Navbar({ onOpenModal }: NavbarProps) {
  const { editable } = useStudio();
  const [scrolled, setScrolled] = useState(false);
  const [closed, setClosed] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [siteDark, setSiteDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  // When the bar opens under the mouse, its links wait for the next mouse move. Otherwise a click meant
  // for the logo could land on a link, and a dropdown would open by itself.
  const [asleep, setAsleep] = useState(false);

  // Unified T-tab dropdown state
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [renderedDropdown, setRenderedDropdown] = useState<string | null>(null);
  const [barRect, setBarRect] = useState({ w: 0, h: 58 });
  const [tabGeom, setTabGeom] = useState({ x: 0, h: 0 });
  const [animPath, setAnimPath] = useState<string | null>(null);
  const [animTotalH, setAnimTotalH] = useState(58);

  const barRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dropdownCloseTimer = useRef<number | undefined>(undefined);

  // One value drives the whole move: 1 = long bar, 0 = short pill.
  const open = useMotionValue(1);
  const tabXMotion = useMotionValue(0);
  const tabHMotion = useMotionValue(0);
  const spring = useRef<typeof CALM | typeof QUICK>(CALM);

  // Sync with site-wide Dark Mode toggle on <html>
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setSiteDark(root.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  // Track exact bar dimensions so the unified T-shape path always aligns to the pixel
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const update = () => {
      const rect = bar.getBoundingClientRect();
      setBarRect((prev) =>
        Math.abs(prev.w - rect.width) < 0.5 && Math.abs(prev.h - rect.height) < 0.5
          ? prev
          : { w: rect.width, h: rect.height }
      );
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // Away from the top of the page the bar rests as a short pill. A short scroll, up or down, opens it
  // for a moment; scrolling on further closes it. The mouse also opens it by staying on it.
  useEffect(() => {
    const bar = barRef.current!;
    let start = window.scrollY;
    let edge = start;
    let wantShort = false;
    let pause: number | undefined;
    let idle: number | undefined;
    let mouseInside = false;
    let tabbing = false;
    let mouseFrom: { x: number; y: number } | undefined;
    let timer: number | undefined;

    const followScroll = () => {
      spring.current = CALM;
      setClosed(wantShort && !(tabbing && bar.querySelector(':focus-visible')));
    };
    const forgetMouse = () => {
      clearTimeout(timer);
      timer = mouseFrom = undefined;
      mouseInside = false;
    };

    const onScroll = () => {
      const y = Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight);
      setScrolled(y > TOP_ZONE);
      setOverDark(isOverDark(bar));
      clearTimeout(pause);
      clearTimeout(idle);
      if (y <= TOP_ZONE) {
        start = edge = y;
        wantShort = false;
        return followScroll();
      }

      const turning = (y - edge) * (edge - start) < 0;
      if (!turning) {
        edge = y;
      } else if (Math.abs(y - edge) >= MIN_TRAVEL) {
        start = edge;
        edge = y;
      }
      const travel = Math.abs(edge - start);
      if (travel >= MIN_TRAVEL) {
        wantShort = travel > FAR;
        if (wantShort) {
          forgetMouse();
          setActiveDropdown(null);
        }
        followScroll();
      }

      pause = window.setTimeout(() => {
        start = edge = y;
      }, PAUSE);
      idle = window.setTimeout(() => {
        if (wantShort) return;
        wantShort = true;
        if (!mouseInside) {
          setActiveDropdown(null);
          followScroll();
        }
      }, IDLE_DELAY);
    };

    const onMouseEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setAsleep(open.get() < 0.8);
      forgetMouse();
    };
    const onMouseMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !HAS_LINKS.matches) return;
      setAsleep(open.get() < 0.8);
      mouseFrom ??= { x: e.clientX - e.movementX, y: e.clientY - e.movementY };
      if (Math.hypot(e.clientX - mouseFrom.x, e.clientY - mouseFrom.y) >= MOUSE_TRAVEL) mouseInside = true;
      if ((e.target as Element).closest('button')) {
        clearTimeout(timer);
        timer = undefined;
      } else if (mouseInside && !timer) {
        timer = window.setTimeout(() => {
          spring.current = QUICK;
          setClosed(false);
        }, OPEN_DELAY);
      }
    };
    const onMouseLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      setAsleep(false);
      forgetMouse();
      timer = window.setTimeout(followScroll, CLOSE_DELAY);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') tabbing = true;
      if (e.key === 'Escape') setActiveDropdown(null);
    };
    const onPointer = () => {
      tabbing = false;
    };
    const onFocus = () => {
      if (tabbing) setClosed(false);
    };

    onScroll();
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('wheel', onPointer, { passive: true });
    window.addEventListener('pointerdown', onPointer, true);
    bar.addEventListener('focusin', onFocus);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    bar.addEventListener('pointerenter', onMouseEnter);
    bar.addEventListener('pointermove', onMouseMove);
    bar.addEventListener('pointerleave', onMouseLeave);
    return () => {
      clearTimeout(timer);
      clearTimeout(pause);
      clearTimeout(idle);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('wheel', onPointer);
      window.removeEventListener('pointerdown', onPointer, true);
      bar.removeEventListener('focusin', onFocus);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      bar.removeEventListener('pointerenter', onMouseEnter);
      bar.removeEventListener('pointermove', onMouseMove);
      bar.removeEventListener('pointerleave', onMouseLeave);
    };
  }, [open]);

  // The Studio needs every link in reach to edit it, so the bar stays long there.
  const short = closed && !mobileOpen && !editable;

  useEffect(() => {
    if (short) setActiveDropdown(null);
  }, [short]);

  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const target = short ? 0 : 1;
    if (reduceMotion) return open.jump(target);
    const move = animate(open, target, spring.current);
    return () => move.stop();
  }, [short, reduceMotion, open]);

  // Hover open/close helpers with gentle grace window so diagonal pointer movement never flickers
  const cancelDropdownClose = useCallback(() => {
    if (dropdownCloseTimer.current) {
      clearTimeout(dropdownCloseTimer.current);
      dropdownCloseTimer.current = undefined;
    }
  }, []);

  const openDropdown = useCallback(
    (label: string) => {
      if (short || asleep) return;
      cancelDropdownClose();
      setActiveDropdown(label);
      setRenderedDropdown(label);
    },
    [short, asleep, cancelDropdownClose]
  );

  const scheduleDropdownClose = useCallback(() => {
    cancelDropdownClose();
    dropdownCloseTimer.current = window.setTimeout(() => {
      setActiveDropdown(null);
    }, 130);
  }, [cancelDropdownClose]);

  useEffect(() => () => cancelDropdownClose(), [cancelDropdownClose]);

  // Measure target X (centered under the active dropdown trigger) and steady target height of the attached tab
  useLayoutEffect(() => {
    if (!activeDropdown || !barRef.current) {
      setTabGeom((prev) => ({ ...prev, h: 0 }));
      return;
    }
    const barBox = barRef.current.getBoundingClientRect();
    const btn = triggerRefs.current[activeDropdown];
    const r = barBox.height / 2;
    let targetX = (barBox.width - TAB_WIDTH) / 2;
    if (btn) {
      const btnBox = btn.getBoundingClientRect();
      const centerRel = btnBox.left - barBox.left + btnBox.width / 2;
      targetX = Math.max(r + 6, Math.min(centerRel - TAB_WIDTH / 2, barBox.width - r - TAB_WIDTH - 6));
    }
    setTabGeom({ x: targetX, h: TAB_HEIGHT });
  }, [activeDropdown, barRect.w, barRect.h]);

  // Smoothly animate the unified SVG T-tab clip-path and rim at 60fps
  useEffect(() => {
    const wasClosed = tabHMotion.get() <= 0.5;
    if (activeDropdown && wasClosed) {
      // Jump horizontally to the newly hovered trigger before dropping straight down
      tabXMotion.jump(tabGeom.x);
    }

    const updatePath = () => {
      const h = tabHMotion.get();
      if (h <= 0.5) {
        setAnimPath(null);
        setAnimTotalH(barRect.h);
        if (!activeDropdown) setRenderedDropdown(null);
        return;
      }
      const x = tabXMotion.get();
      setAnimPath(buildUnifiedNavPath(barRect.w, barRect.h, x, TAB_WIDTH, h));
      setAnimTotalH(barRect.h + h);
    };

    const unsubX = tabXMotion.on('change', updatePath);
    const unsubH = tabHMotion.on('change', updatePath);

    if (reduceMotion) {
      tabXMotion.jump(tabGeom.x);
      tabHMotion.jump(tabGeom.h);
      updatePath();
      return () => {
        unsubX();
        unsubH();
      };
    }

    const ctrlX = animate(tabXMotion, tabGeom.x, TAB_SLIDE_SPRING);
    const ctrlH = animate(tabHMotion, tabGeom.h, TAB_OPEN_SPRING);
    updatePath();

    return () => {
      ctrlX.stop();
      ctrlH.stop();
      unsubX();
      unsubH();
    };
  }, [tabGeom.x, tabGeom.h, barRect.w, barRect.h, activeDropdown, reduceMotion, tabXMotion, tabHMotion]);

  const activeGroup = renderedDropdown ? DROPDOWNS.find((g) => g.label === renderedDropdown) ?? null : null;

  // The phone menu is a light page, whatever was behind the bar before.
  const dark = (siteDark || overDark) && !mobileOpen;
  const tone: GlassTone = dark ? 'dark' : scrolled || mobileOpen ? 'light' : 'clear';
  const isExpanded = animPath !== null;

  const link = `rounded-full px-3.5 py-2 text-[0.86rem] font-medium transition-colors duration-75 ${
    dark
      ? 'text-white/90 hover:bg-white/12 hover:text-white'
      : 'text-[#1E293B] hover:bg-[#0F172A]/[0.07] hover:text-[#0F172A]'
  }`;

  const dropdownItemClass = `block w-full cursor-pointer rounded-xl px-3.5 py-2 text-left text-[0.86rem] leading-5 font-medium whitespace-nowrap transition-all duration-200 hover:translate-x-0.5 ${
    dark
      ? 'text-white/92 hover:bg-white/14 hover:text-white'
      : 'text-[#0F172A] hover:bg-white/35 hover:text-[#0F172A]'
  }`;

  return (
    <>
      {/* Only the bar itself takes clicks; the page stays clickable beside the short pill. */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
        <div className="mx-auto flex max-w-[1240px] justify-center">
          {/* flex-grow below 1 takes only that share of the free space: 0 = as wide as its content */}
          <motion.div
            ref={barRef}
            style={{ '--open': open } as MotionStyle}
            onMouseLeave={scheduleDropdownClose}
            className="pointer-events-auto relative isolate flex flex-[var(--open)_1_auto] items-center gap-4 rounded-full py-2 pr-2 pl-4"
          >
            {/* Liquid Glass Surface (exact original GlassSurface pill at rest, unified liquid-glass T-shape on hover) */}
            {!isExpanded ? (
              <GlassSurface tone={tone} />
            ) : (
              <UnifiedGlassSurface
                tone={tone}
                barW={barRect.w}
                barH={barRect.h}
                targetTabX={tabGeom.x}
                tabW={TAB_WIDTH}
                targetTabH={TAB_HEIGHT}
                tabRadius={TAB_RADIUS}
                animTotalH={animTotalH}
                clipPath={animPath}
              />
            )}

            <a
              href="#top"
              onMouseEnter={scheduleDropdownClose}
              // A finger cannot stay on the bar the way a mouse does, so its first tap opens the short bar.
              onClick={(e) => {
                if (!short || !HAS_LINKS.matches || !NO_MOUSE.matches) return;
                e.preventDefault();
                setClosed(false);
              }}
              className="inline-flex shrink-0 items-center transition-opacity hover:opacity-80"
              aria-label="Condotel Home"
            >
              <CondotelLogo dark={dark} />
            </a>

            <div className="flex w-0 grow justify-center">
              <nav
                inert={short}
                className={`hidden shrink-0 items-center gap-0.5 *:translate-x-[calc((1-var(--open))*var(--pull))] *:opacity-[calc((var(--open)-var(--gone))*5)] lg:flex xl:gap-1 ${
                  asleep ? 'pointer-events-none' : ''
                }`}
                aria-label="Primary Navigation"
              >
                <button
                  type="button"
                  style={fold(-3)}
                  onMouseEnter={scheduleDropdownClose}
                  onClick={() => {
                    setActiveDropdown(null);
                    onOpenModal({ type: 'search' });
                  }}
                  className={`cursor-pointer ${link}`}
                >
                  <E k="nav.search">Search</E>
                </button>
                <a
                  href="#neighborhoods"
                  style={fold(-2)}
                  onMouseEnter={scheduleDropdownClose}
                  onClick={() => setActiveDropdown(null)}
                  className={link}
                >
                  <E k="nav.locations">Locations</E>
                </a>
                <a
                  href="#for-partners"
                  style={fold(-1)}
                  onMouseEnter={scheduleDropdownClose}
                  onClick={() => setActiveDropdown(null)}
                  className={link}
                >
                  <E k="nav.owners">Owners</E>
                </a>

                {DROPDOWNS.map((group, place) => {
                  const isActive = activeDropdown === group.label;
                  return (
                    <div
                      key={group.label}
                      style={fold(place)}
                      className="relative"
                      onMouseEnter={() => openDropdown(group.label)}
                    >
                      <button
                        ref={(el) => {
                          triggerRefs.current[group.label] = el;
                        }}
                        type="button"
                        aria-expanded={isActive}
                        onFocus={() => openDropdown(group.label)}
                        onClick={() =>
                          activeDropdown === group.label ? setActiveDropdown(null) : openDropdown(group.label)
                        }
                        className={`inline-flex cursor-pointer items-center gap-1 ${link} ${
                          isActive
                            ? dark
                              ? 'bg-white/14 text-white'
                              : 'bg-[#0F172A]/[0.08] text-[#0F172A]'
                            : ''
                        }`}
                      >
                        <E k={`nav.${group.label.toLowerCase()}`}>{group.label}</E>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-100 ${isActive ? 'rotate-180' : ''}`}
                        />
                      </button>
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="flex shrink-0 items-center lg:hidden xl:flex" onMouseEnter={scheduleDropdownClose}>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setActiveDropdown(null);
                  onOpenModal({ type: 'contact', topic: 'Private Tour' });
                }}
                className={`hidden cursor-pointer rounded-full px-5 py-2.5 text-[0.84rem] font-semibold whitespace-nowrap transition-colors duration-300 hover:bg-[#2563EB] hover:text-white sm:inline-flex ${
                  dark ? 'bg-white text-[#0F172A]' : 'bg-[#0F172A] text-white'
                }`}
              >
                <E k="nav.cta">Book a Tour</E>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className={`ml-2 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-300 lg:hidden ${
                  dark ? 'text-white' : 'text-[#0F172A]'
                }`}
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

            {/* Attached T-Tab Dropdown Content (height-clipped & frame-locked to glass tab so text never overflows) */}
            {isExpanded && activeGroup && (
              <motion.div
                role="menu"
                onMouseEnter={cancelDropdownClose}
                onMouseLeave={scheduleDropdownClose}
                animate={{ opacity: activeDropdown ? 1 : 0 }}
                transition={{ duration: activeDropdown ? 0.18 : 0.12, ease: 'easeOut' }}
                style={{ width: TAB_WIDTH, x: tabXMotion, height: tabHMotion }}
                className={`absolute top-full left-0 z-10 overflow-hidden rounded-b-[28px] ${
                  activeDropdown ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="flex h-full flex-col justify-center px-3 pt-1.5 pb-3.5">
                  <motion.div
                    key={activeGroup.label}
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.08, ease: 'easeOut' }}
                    className="flex flex-col gap-1"
                  >
                    {activeGroup.items.map((item) =>
                      item.href ? (
                        <a
                          key={item.label}
                          href={item.href}
                          role="menuitem"
                          onClick={() => setActiveDropdown(null)}
                          className={dropdownItemClass}
                        >
                          {item.label}
                        </a>
                      ) : (
                        <button
                          key={item.label}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setActiveDropdown(null);
                            onOpenModal({ type: 'contact', topic: item.topic });
                          }}
                          className={dropdownItemClass}
                        >
                          {item.label}
                        </button>
                      )
                    )}
                  </motion.div>
                </div>
              </motion.div>
            )}
          </motion.div>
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
              ].map((linkItem) => (
                <a
                  key={linkItem.label}
                  href={linkItem.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-[#E8E8E3] pb-3 text-2xl font-normal tracking-tight text-[#0F172A]"
                >
                  {linkItem.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
