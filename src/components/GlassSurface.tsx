import { Fragment, useId, useMemo } from 'react';

/**
 * Liquid glass for the pill-shaped bar (and its unified T-tab on hover), after the Glass Surface
 * look on reactbits.dev: the edge bends what is behind it like a lens, the centre is calm and
 * slightly frosted.
 */

/** Height the bend map is drawn for; it stretches to the real height of the bar (px). */
const HEIGHT = 58;
/** Width of one rounded end, wide enough for the strongest bend (px). */
const END = 80;
/** How far the bending edge reaches into the bar (px). */
const BEVEL = 22;
/** How far inward the outermost edge looks (px). */
const BEND = 40;
/** Blur of the bending edge and of the centre (px). */
const EDGE_BLUR = 0.8;
const CENTRE_BLUR = 5;

/** Only Chromium browsers can bend the page behind an element. The others get plain frosted glass. */
const CAN_BEND = /Chrome\//.test(navigator.userAgent);

export const TONES = {
  clear: 'bg-white/22 shadow-[inset_0_0_12px_2px_rgba(255,255,255,0.22),0_10px_30px_-12px_rgba(15,23,42,0.32)]',
  light:
    'bg-white/48 shadow-[inset_0_0_12px_2px_rgba(255,255,255,0.22),0_0_0_0.5px_rgba(15,23,42,0.1),0_10px_30px_-12px_rgba(15,23,42,0.32)]',
  dark: 'bg-[#0F172A]/42 shadow-[inset_0_0_12px_2px_rgba(255,255,255,0.1),0_10px_30px_-12px_rgba(0,0,0,0.6)]',
};

export type GlassTone = keyof typeof TONES;

const UNIFIED_TONE_STYLES: Record<
  GlassTone,
  {
    bgClass: string;
    shadowColor: string;
    ambientOpacity: number;
    contactOpacity: number;
    outerStroke: string;
    strokeTop: string;
    strokeMid: string;
    strokeBot: string;
  }
> = {
  clear: {
    bgClass: 'bg-white/22',
    shadowColor: '#0F172A',
    ambientOpacity: 0.24,
    contactOpacity: 0.1,
    outerStroke: 'rgba(255, 255, 255, 0.18)',
    strokeTop: 'rgba(255, 255, 255, 0.92)',
    strokeMid: 'rgba(255, 255, 255, 0.20)',
    strokeBot: 'rgba(255, 255, 255, 0.68)',
  },
  light: {
    bgClass: 'bg-white/56',
    shadowColor: '#0F172A',
    ambientOpacity: 0.22,
    contactOpacity: 0.1,
    outerStroke: 'rgba(15, 23, 42, 0.12)',
    strokeTop: 'rgba(255, 255, 255, 0.96)',
    strokeMid: 'rgba(15, 23, 42, 0.08)',
    strokeBot: 'rgba(15, 23, 42, 0.12)',
  },
  dark: {
    bgClass: 'bg-[#0F172A]/42',
    shadowColor: '#000000',
    ambientOpacity: 0.56,
    contactOpacity: 0.28,
    outerStroke: 'rgba(255, 255, 255, 0.14)',
    strokeTop: 'rgba(255, 255, 255, 0.42)',
    strokeMid: 'rgba(255, 255, 255, 0.12)',
    strokeBot: 'rgba(255, 255, 255, 0.28)',
  },
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Red and green tell each pixel which way and how far to look (128 = straight through). Blue marks the calm centre. */
function drawPart(part: 'left' | 'middle' | 'right'): string {
  const density = 2;
  const radius = HEIGHT / 2;
  const width = part === 'middle' ? 4 : END;
  const canvas = document.createElement('canvas');
  canvas.width = width * density;
  canvas.height = HEIGHT * density;
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(canvas.width, canvas.height);

  for (let i = 0; i < image.data.length; i += 4) {
    const x = (((i / 4) % canvas.width) + 0.5) / density;
    const y = (Math.floor(i / 4 / canvas.width) + 0.5) / density;
    // Offset from the centre line of the pill, then how far this pixel is from the edge of the glass.
    const dx = part === 'left' ? Math.min(0, x - radius) : part === 'right' ? Math.max(0, x - (width - radius)) : 0;
    const dy = y - radius;
    const distance = Math.hypot(dx, dy) || 1;
    const edge = radius - distance;
    const slope = clamp(1 - edge / BEVEL);
    const bend = 127 * (1 - Math.sqrt(1 - slope * slope));
    const calm = clamp((edge - 8) / 13);
    image.data.set(
      [128 - (dx / distance) * bend, 128 - (dy / distance) * bend, 255 * calm * calm * (3 - 2 * calm), 255],
      i
    );
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/**
 * Generates the exact same liquid-glass refractive bend map for the attached rounded-bottom tab
 * (bevel along left, right, and rounded bottom edges; calm neutral top edge where it fuses into the pill).
 */
function drawTabMap(tabW: number, tabH: number, tabR: number): string {
  const w = Math.max(16, Math.round(tabW));
  const h = Math.max(16, Math.round(tabH));
  const r = Math.min(tabR, w / 2, h / 2);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(w, h);

  for (let py = 0; py < h; py++) {
    const y = py + 0.5;
    for (let px = 0; px < w; px++) {
      const x = px + 0.5;
      // Signed distance to the nearest outer boundary of the attached tab (open along top y = 0)
      let nx = 0;
      let ny = 0;
      let edge = 999;

      if (y > h - r && x < r) {
        // Bottom-left rounded corner
        const dx = x - r;
        const dy = y - (h - r);
        const dist = Math.hypot(dx, dy) || 1;
        edge = r - dist;
        nx = dx / dist;
        ny = dy / dist;
      } else if (y > h - r && x > w - r) {
        // Bottom-right rounded corner
        const dx = x - (w - r);
        const dy = y - (h - r);
        const dist = Math.hypot(dx, dy) || 1;
        edge = r - dist;
        nx = dx / dist;
        ny = dy / dist;
      } else {
        const dLeft = x;
        const dRight = w - x;
        const dBottom = h - y;
        edge = Math.min(dLeft, dRight, dBottom);
        if (edge === dLeft) nx = -1;
        else if (edge === dRight) nx = 1;
        else ny = 1;
      }

      const slope = clamp(1 - edge / BEVEL);
      const bend = 127 * (1 - Math.sqrt(1 - slope * slope));
      const calm = clamp((edge - 8) / 13);
      const idx = (py * w + px) * 4;
      image.data[idx] = 128 - nx * bend;
      image.data[idx + 1] = 128 - ny * bend;
      image.data[idx + 2] = 255 * calm * calm * (3 - 2 * calm);
      image.data[idx + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

let partLeft: string | undefined;
let partMiddle: string | undefined;
let partRight: string | undefined;
let map: string | undefined;
const tabMapCache = new Map<string, string>();

function ensurePillParts() {
  partLeft ??= drawPart('left');
  partMiddle ??= drawPart('middle');
  partRight ??= drawPart('right');
}

function getTabMap(tabW: number, tabH: number, tabR: number): string {
  const key = `${Math.round(tabW)}x${Math.round(tabH)}x${Math.round(tabR)}`;
  let cached = tabMapCache.get(key);
  if (!cached) {
    cached = drawTabMap(tabW, tabH, tabR);
    tabMapCache.set(key, cached);
  }
  return cached;
}

/**
 * The whole map as one picture: the rounded ends keep their size and only the middle stretches,
 * so it fits every width of the bar without being drawn again.
 */
function drawMap(): string {
  ensurePillParts();
  const fill = 'height="100%" preserveAspectRatio="none"';
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
      <image href="${partMiddle}" width="100%" ${fill}/>
      <image href="${partLeft}" width="${END}" ${fill}/>
      <svg x="100%" overflow="visible"><image href="${partRight}" x="${-END}" width="${END}" ${fill}/></svg>
    </svg>`
  )}`;
}

/**
 * Composes one seamless displacement map for the unified pill + attached T-tab silhouette:
 * - Top row (0..barH): exact pill lens bevels
 * - Junction bridge at [tabX + BEVEL .. tabX + tabW - BEVEL]: calm neutral glass (no seam bend!)
 * - Bottom attached tab (barH..barH+tabH): matching liquid-glass lens bevels around left/right/bottom corners
 */
function drawUnifiedMap(barW: number, barH: number, tabX: number, tabW: number, tabH: number, tabR: number): string {
  ensurePillParts();
  const w = Math.max(1, Math.round(barW));
  const h = Math.max(1, Math.round(barH));
  const th = Math.max(16, Math.round(tabH));
  const totalH = h + th;
  const r = h / 2;
  const safeLeft = Math.round(Math.max(r + 6, Math.min(tabX, w - r - tabW - 6)));
  const safeW = Math.round(Math.min(tabW, w - r - 6 - safeLeft));
  const tabHref = getTabMap(safeW, th, tabR);
  const bridgeX = safeLeft + 10;
  const bridgeW = Math.max(0, safeW - 20);

  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${totalH}" viewBox="0 0 ${w} ${totalH}">
      <rect width="${w}" height="${totalH}" fill="rgb(128,128,255)"/>
      <image href="${partMiddle}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none"/>
      <image href="${partLeft}" x="0" y="0" width="${END}" height="${h}" preserveAspectRatio="none"/>
      <image href="${partRight}" x="${w - END}" y="0" width="${END}" height="${h}" preserveAspectRatio="none"/>
      <rect x="${bridgeX}" y="${h - BEVEL}" width="${bridgeW}" height="${BEVEL + 2}" fill="rgb(128,128,255)"/>
      <image href="${tabHref}" x="${safeLeft}" y="${h}" width="${safeW}" height="${th}" preserveAspectRatio="none"/>
    </svg>`
  )}`;
}

/** Keeps one colour. Each colour bends a little differently, which gives the faint rainbow at the edge. */
const COLOURS = [
  '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
  '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0',
];

function BendFilter({ id, href }: { id: string; href: string }) {
  return (
    // Percentages inside the filter follow the size of this svg, so it has to fill the glass.
    <svg className="pointer-events-none absolute inset-0 h-full w-full">
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={href} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />

        {COLOURS.map((colour, i) => (
          <Fragment key={i}>
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={BEND * 2 * (0.92 + i * 0.04)}
              xChannelSelector="R"
              yChannelSelector="G"
            />
            <feColorMatrix values={colour} result={`colour${i}`} />
          </Fragment>
        ))}
        <feBlend in="colour0" in2="colour1" mode="screen" />
        <feBlend in2="colour2" mode="screen" />
        <feGaussianBlur stdDeviation={EDGE_BLUR} result="edge" />

        <feGaussianBlur in="SourceGraphic" stdDeviation={CENTRE_BLUR} result="frost" />
        <feColorMatrix in="map" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 1 0 0" result="calm" />
        <feComposite in="frost" in2="calm" operator="in" result="centre" />
        <feMerge>
          <feMergeNode in="edge" />
          <feMergeNode in="centre" />
        </feMerge>
      </filter>
    </svg>
  );
}

export function GlassSurface({ tone }: { tone: GlassTone }) {
  const id = useId();
  map ??= drawMap();
  const backdropFilter = CAN_BEND ? `url("#${id}") saturate(1.5)` : 'blur(14px) saturate(1.6)';
  return (
    <span
      aria-hidden="true"
      style={{ backdropFilter, WebkitBackdropFilter: backdropFilter }}
      className={`pointer-events-none absolute -inset-px -z-10 rounded-full transition-[background-color,box-shadow] duration-300 ${TONES[tone]}`}
    >
      {CAN_BEND && <BendFilter id={id} href={map} />}
      <span className="glass-rim" />
    </span>
  );
}

interface UnifiedGlassSurfaceProps {
  tone: GlassTone;
  barW: number;
  barH: number;
  targetTabX: number;
  tabW: number;
  targetTabH: number;
  tabRadius: number;
  animTotalH: number;
  clipPath: string;
}

/**
 * Unified liquid-glass surface for the pill + attached T-tab on hover:
 * uses the exact same GlassSurface lens refraction filter, calm centre, and specular glass rim.
 */
export function UnifiedGlassSurface({
  tone,
  barW,
  barH,
  targetTabX,
  tabW,
  targetTabH,
  tabRadius,
  animTotalH,
  clipPath,
}: UnifiedGlassSurfaceProps) {
  const id = useId();
  const rimGradId = `${id}-rim`;
  const shadowFilterId = `${id}-shadow`;
  const style = UNIFIED_TONE_STYLES[tone];

  // Recompute SVG displacement map only when target geometry changes (never per animation frame -> zero flicker)
  const mapHref = useMemo(() => {
    if (!CAN_BEND || barW <= 0 || targetTabH <= 0) return '';
    return drawUnifiedMap(barW, barH, targetTabX, tabW, targetTabH, tabRadius);
  }, [barW, barH, targetTabX, tabW, targetTabH, tabRadius]);

  const backdropFilter = CAN_BEND && mapHref ? `url("#${id}") saturate(1.5)` : 'blur(14px) saturate(1.6)';
  const filterBoxH = Math.max(animTotalH, barH + targetTabH);

  return (
    <>
      {/* Hidden sizing container holding the SVG BendFilter matched to the full T-shape bounds */}
      {CAN_BEND && mapHref && (
        <div
          aria-hidden="true"
          style={{ width: barW, height: filterBoxH }}
          className="pointer-events-none absolute top-0 left-0 -z-20"
        >
          <BendFilter id={id} href={mapHref} />
        </div>
      )}

      {/* Exterior-only elevated drop shadow matching the full unified T-shape silhouette (punches out interior so glass stays clear) */}
      <svg
        aria-hidden="true"
        width={barW}
        height={animTotalH}
        viewBox={`0 0 ${barW} ${animTotalH}`}
        className="pointer-events-none absolute top-0 left-0 -z-20 overflow-visible"
      >
        <defs>
          <filter id={shadowFilterId} x="-15%" y="-25%" width="130%" height="180%" colorInterpolationFilters="sRGB">
            {/* Soft elevated ambient shadow */}
            <feOffset dx="0" dy="12" in="SourceAlpha" result="ambOff" />
            <feGaussianBlur stdDeviation="14" in="ambOff" result="ambBlur" />
            <feFlood floodColor={style.shadowColor} floodOpacity={style.ambientOpacity} result="ambColor" />
            <feComposite in="ambColor" in2="ambBlur" operator="in" result="ambShadow" />

            {/* Crisp near contact shadow so white-on-white light sections stay sharply defined */}
            <feOffset dx="0" dy="3" in="SourceAlpha" result="nearOff" />
            <feGaussianBlur stdDeviation="4" in="nearOff" result="nearBlur" />
            <feFlood floodColor={style.shadowColor} floodOpacity={style.contactOpacity} result="nearColor" />
            <feComposite in="nearColor" in2="nearBlur" operator="in" result="nearShadow" />

            <feMerge result="bothShadows">
              <feMergeNode in="ambShadow" />
              <feMergeNode in="nearShadow" />
            </feMerge>
            {/* Keep shadow strictly OUTSIDE the glass silhouette so translucent interior is never muddied */}
            <feComposite in="bothShadows" in2="SourceAlpha" operator="out" />
          </filter>
        </defs>
        <path d={clipPath} fill="#000" filter={`url(#${shadowFilterId})`} />
      </svg>

      {/* Unfiltered backdrop layer clipped to the live animated T-shape path */}
      <div
        aria-hidden="true"
        style={{
          width: barW,
          height: filterBoxH,
          clipPath: `path("${clipPath}")`,
          WebkitClipPath: `path("${clipPath}")`,
          backdropFilter,
          WebkitBackdropFilter: backdropFilter,
        }}
        className={`pointer-events-none absolute top-0 left-0 -z-10 transition-colors duration-300 ${style.bgClass}`}
      />

      {/* Continuous outer hairline + specular glass rim tracing the unified T-shape */}
      <svg
        aria-hidden="true"
        width={barW}
        height={animTotalH}
        viewBox={`0 0 ${barW} ${animTotalH}`}
        className="pointer-events-none absolute top-0 left-0 -z-10 overflow-visible"
      >
        <defs>
          <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={style.strokeTop} />
            <stop offset="35%" stopColor={style.strokeMid} />
            <stop offset="68%" stopColor={style.strokeMid} />
            <stop offset="100%" stopColor={style.strokeBot} />
          </linearGradient>
        </defs>
        <path
          d={clipPath}
          fill="none"
          stroke={style.outerStroke}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={clipPath}
          fill="none"
          stroke={`url(#${rimGradId})`}
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </>
  );
}
