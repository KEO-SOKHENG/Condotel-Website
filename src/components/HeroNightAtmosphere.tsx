import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  NIGHT_BUILDING_HEIGHT,
  NIGHT_BUILDING_LEFT,
  NIGHT_BUILDING_PICTURE,
  NIGHT_BUILDING_TOP,
  NIGHT_BUILDING_WIDTH,
  NIGHT_LANDSCAPE_HEIGHT,
  NIGHT_LANDSCAPE_PICTURE,
  NIGHT_LANDSCAPE_TOP,
} from './heroFrame';

interface HeroNightAtmosphereProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const TW = 5760;
const TH = 3640;

// Precision soil-level recessed LED uplight lens coordinates at the base of the 4 foreground trees
const TREE_FIXTURE_GLINTS = [
  { id: 'tree-1', cx: 1715, baseY: 3392, w: 72, h: 30, onDelay: 0.14, offDelay: 1.24 },
  { id: 'tree-2', cx: 2280, baseY: 3366, w: 62, h: 26, onDelay: 0.2, offDelay: 1.18 },
  { id: 'tree-3', cx: 3575, baseY: 3392, w: 72, h: 30, onDelay: 0.16, offDelay: 1.22 },
  { id: 'tree-4', cx: 4085, baseY: 3378, w: 66, h: 28, onDelay: 0.24, offDelay: 1.14 },
];

// Subtle recessed lawn-edge architectural step lights (exact pixel alignment with garden lawn fixtures)
const GARDEN_LAWN_LIGHTS = [
  { id: 'lawn-1', cx: 1700, cy: 3482, onDelay: 0.26, offDelay: 1.08 },
  { id: 'lawn-2', cx: 3575, cy: 3482, onDelay: 0.28, offDelay: 1.06 },
  { id: 'lawn-3', cx: 4085, cy: 3482, onDelay: 0.32, offDelay: 1.02 },
];

interface StarEntity {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  color: string;
}

interface MeteorEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
  width: number;
  brightness: number;
}

interface FireflyEntity {
  minXRatio: number;
  maxXRatio: number;
  minYRatio: number;
  maxYRatio: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  turnSpeed: number;
  depth: number; // 0.45 (far) .. 1.15 (near)
  flashTimer: number;
  flashInterval: number;
  flashDuration: number;
  hue: string;
}

/**
 * High-DPI 60fps Canvas 2D engine for photorealistic night sky:
 * - Multi-magnitude natural starfield with atmospheric scintillation
 * - Real-life meteors / shooting stars with incandescent pinpoint head & tapered plasma trail
 * - Biological Lampyridae fireflies with organic wandering flight & asymmetric bioluminescent flash cycles
 */
function NightSkyCanvas({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isDark) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.floor(rect.width));
      const nextH = Math.max(1, Math.floor(rect.height));
      if (nextW === width && nextH === height) return;
      const scaleX = width > 1 ? nextW / width : 1;
      const scaleY = height > 1 ? nextH / height : 1;
      const wasUnready = width <= 1 || height <= 50;
      width = nextW;
      height = nextH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (wasUnready && stars && fireflies) {
        for (const s of stars) {
          s.x = (0.16 + Math.random() * 0.68) * width;
          s.y = (0.015 + Math.pow(Math.random(), 1.35) * 0.42) * height;
        }
        for (const f of fireflies) {
          f.x = (f.minXRatio + Math.random() * (f.maxXRatio - f.minXRatio)) * width;
          f.y = (f.minYRatio + Math.random() * (f.maxYRatio - f.minYRatio)) * height;
        }
      } else if (stars && fireflies) {
        for (const s of stars) {
          s.x *= scaleX;
          s.y *= scaleY;
        }
        for (const f of fireflies) {
          f.x *= scaleX;
          f.y *= scaleY;
        }
      }
    };

    // Declare arrays before initial resize so ResizeObserver can rescale them safely
    let stars: StarEntity[] = [];
    let fireflies: FireflyEntity[] = [];

    resize();
    window.addEventListener('resize', resize);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // 1. Natural starfield (concentrated in the upper sky, realistic star temperatures)
    const starColors = ['#FFFFFF', '#E6F0FF', '#CFE2FF', '#FFF6E5', '#FFFFFF'];
    stars = Array.from({ length: 135 }, (_, i) => {
      const mag = Math.pow(Math.random(), 2.4); // many faint stars, few bright ones
      return {
        x: (0.16 + Math.random() * 0.68) * width,
        y: (0.015 + Math.pow(Math.random(), 1.35) * 0.42) * height,
        r: 0.55 + mag * 1.65,
        baseAlpha: 0.25 + mag * 0.72,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 2.2,
        color: starColors[i % starColors.length],
      };
    });

    // 2. Real-life Meteors / Shooting Stars
    const meteors: MeteorEntity[] = [];
    let nextMeteorIn = 0.6; // Spawn first shooting star shortly after entering dark mode

    const spawnMeteor = () => {
      const fromRight = Math.random() > 0.35;
      const startX = fromRight
        ? (0.52 + Math.random() * 0.28) * width
        : (0.2 + Math.random() * 0.28) * width;
      const startY = (0.04 + Math.random() * 0.22) * height;
      const angle = fromRight
        ? Math.PI - (0.38 + Math.random() * 0.28) // streaks down-left toward/behind the building
        : 0.38 + Math.random() * 0.28; // streaks down-right toward/behind the building
      const speed = 760 + Math.random() * 620;
      const isBright = Math.random() > 0.65;

      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.62 + Math.random() * 0.52,
        length: isBright ? 210 + Math.random() * 110 : 120 + Math.random() * 80,
        width: isBright ? 2.2 : 1.4,
        brightness: isBright ? 1.0 : 0.78,
      });
    };

    // 3. Delicate small Fireflies strictly in the side forests & hovering under the 4 foreground trees (never over building/sky)
    const forestTopRatio = 2540 / TH;
    const forestBottomRatio = 3380 / TH;
    const gardenTopRatio = 3165 / TH;
    const gardenBottomRatio = 3445 / TH;

    // Under-tree micro-zones (around trunks, lower branches & ornamental shrubs beneath the 4 foreground trees)
    const underTreeZones = [
      { minX: 1470 / TW, maxX: 1960 / TW, minY: 3175 / TH, maxY: 3440 / TH }, // Tree 1 (far left)
      { minX: 2070 / TW, maxX: 2415 / TW, minY: 3190 / TH, maxY: 3440 / TH }, // Tree 2 (inner left)
      { minX: 3345 / TW, maxX: 3820 / TW, minY: 3175 / TH, maxY: 3440 / TH }, // Tree 3 (inner right)
      { minX: 3860 / TW, maxX: 4320 / TW, minY: 3190 / TH, maxY: 3440 / TH }, // Tree 4 (far right)
    ];

    const sideForestZones = [
      { minX: 520 / TW, maxX: 2260 / TW, minY: forestTopRatio, maxY: forestBottomRatio }, // Left forest
      { minX: 3500 / TW, maxX: 5240 / TW, minY: forestTopRatio, maxY: forestBottomRatio }, // Right forest
    ];

    const fireflyHues = ['236, 255, 118', '253, 244, 130', '212, 252, 108', '255, 228, 122'];
    const makeFirefly = (
      zone: { minX: number; maxX: number; minY: number; maxY: number },
      idx: number,
      isUnderTree: boolean
    ): FireflyEntity => ({
      minXRatio: zone.minX,
      maxXRatio: zone.maxX,
      minYRatio: zone.minY,
      maxYRatio: zone.maxY,
      x: (zone.minX + Math.random() * (zone.maxX - zone.minX)) * width,
      y: (zone.minY + Math.random() * (zone.maxY - zone.minY)) * height,
      vx: 0,
      vy: 0,
      angle: Math.random() * Math.PI * 2,
      turnSpeed: (Math.random() - 0.5) * 1.3,
      depth: isUnderTree ? 0.55 + Math.random() * 0.55 : 0.45 + Math.random() * 0.6,
      flashTimer: Math.random() * 4.5,
      flashInterval: 2.4 + Math.random() * 3.4,
      flashDuration: 0.8 + Math.random() * 0.5,
      hue: fireflyHues[idx % fireflyHues.length],
    });

    fireflies = [
      // 20 delicate fireflies specifically fluttering under & around the 4 foreground trees (5 per tree)
      ...Array.from({ length: 20 }, (_, i) => makeFirefly(underTreeZones[i % underTreeZones.length], i, true)),
      // 22 delicate fireflies drifting within the left & right forest canopies
      ...Array.from({ length: 22 }, (_, i) => makeFirefly(sideForestZones[i % sideForestZones.length], i + 20, false)),
    ];

    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (width < 50 || height < 50) {
        resize();
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // Clip Stars & Shooting Stars strictly to the SKY (so they pass BEHIND the building & mountains!)
      const bPentL = (2378 / TW) * width;
      const bPentR = (3382 / TW) * width;
      const bPentTop = (1046 / TH) * height;
      const bBodyL = (2320 / TW) * width;
      const bBodyR = (3440 / TW) * width;
      const bBodyTop = (1236 / TH) * height;
      const skyBottom = (2340 / TH) * height;

      ctx.save();
      ctx.beginPath();
      // Sky region above the horizon
      ctx.rect(0, 0, width, skyBottom);
      // Punch out the exact Condotel building silhouette (penthouse + main tower) using evenodd fill rule
      ctx.moveTo(bPentL, bBodyTop);
      ctx.lineTo(bPentL, bPentTop);
      ctx.lineTo(bPentR, bPentTop);
      ctx.lineTo(bPentR, bBodyTop);
      ctx.lineTo(bBodyR, bBodyTop);
      ctx.lineTo(bBodyR, skyBottom);
      ctx.lineTo(bBodyL, skyBottom);
      ctx.lineTo(bBodyL, bBodyTop);
      ctx.closePath();
      ctx.clip('evenodd');

      // --- Draw Stars (behind building) ---
      const t = now / 1000;
      for (const s of stars) {
        const twinkle = reducedMotion
          ? 0.85
          : 0.62 + 0.38 * Math.sin(t * s.speed + s.phase);
        const alpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        // Subtle diffraction cross on brightest stars
        if (s.r > 1.75 && alpha > 0.65) {
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillRect(s.x - s.r * 2.4, s.y - 0.35, s.r * 4.8, 0.7);
          ctx.fillRect(s.x - 0.35, s.y - s.r * 2.4, 0.7, s.r * 4.8);
        }
      }

      // --- Update & Draw Shooting Stars (Meteors) ---
      if (!reducedMotion) {
        nextMeteorIn -= dt;
        if (nextMeteorIn <= 0) {
          spawnMeteor();
          nextMeteorIn = 2.1 + Math.random() * 3.8;
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.life += dt;
          if (m.life >= m.maxLife) {
            meteors.splice(i, 1);
            continue;
          }

          m.x += m.vx * dt;
          m.y += m.vy * dt;

          const p = m.life / m.maxLife;
          // Realistic atmospheric burn envelope: fast ignition, bright peak, smooth fade
          const envelope = p < 0.18 ? p / 0.18 : Math.pow(1 - (p - 0.18) / 0.82, 1.65);
          const alpha = envelope * m.brightness;

          const speedMag = Math.hypot(m.vx, m.vy);
          const dx = m.vx / speedMag;
          const dy = m.vy / speedMag;
          const tailLen = m.length * (0.4 + 0.6 * Math.min(p * 3.5, 1));
          const tailX = m.x - dx * tailLen;
          const tailY = m.y - dy * tailLen;

          // Tapered luminous plasma tail
          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          grad.addColorStop(0.14, `rgba(214, 238, 255, ${alpha * 0.78})`);
          grad.addColorStop(0.45, `rgba(147, 197, 253, ${alpha * 0.28})`);
          grad.addColorStop(1, 'rgba(147, 197, 253, 0)');

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = m.width;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          // Incandescent meteor head glow
          const headGlow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.width * 5.5);
          headGlow.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          headGlow.addColorStop(0.35, `rgba(219, 234, 254, ${alpha * 0.55})`);
          headGlow.addColorStop(1, 'rgba(147, 197, 253, 0)');
          ctx.fillStyle = headGlow;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.width * 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Restore sky clip, then strictly clip Fireflies to side forests + under-tree garden beds ONLY (never over building/sky)
      ctx.restore();

      const forestTop = forestTopRatio * height;
      const forestH = (forestBottomRatio - forestTopRatio) * height;
      const gardenTop = gardenTopRatio * height;
      const gardenH = (gardenBottomRatio - gardenTopRatio) * height;
      const leftGardenMaxX = (2425 / TW) * width;
      const rightGardenMinX = (3335 / TW) * width;

      ctx.save();
      ctx.beginPath();
      // Left & right forest zones strictly outside the building walls
      ctx.rect(0, forestTop, bBodyL - 4, forestH);
      ctx.rect(bBodyR + 4, forestTop, width - (bBodyR + 4), forestH);
      // Under-tree lower garden beds (stops cleanly outside the lobby columns)
      ctx.rect(0, gardenTop, leftGardenMaxX, gardenH);
      ctx.rect(rightGardenMinX, gardenTop, width - rightGardenMinX, gardenH);
      ctx.clip();

      // --- Update & Draw Delicate Small Fireflies (Forest & Under-Tree Only) ---
      for (const f of fireflies) {
        const minX = f.minXRatio * width;
        const maxX = f.maxXRatio * width;
        const minY = f.minYRatio * height;
        const maxY = f.maxYRatio * height;

        if (!reducedMotion) {
          f.angle += (Math.sin(t * 0.9 + f.depth * 10) * 0.8 + f.turnSpeed) * dt;
          if (Math.random() < 0.025) {
            f.turnSpeed = (Math.random() - 0.5) * 1.6;
          }
          const speed = 7 + f.depth * 9;
          f.vx = Math.cos(f.angle) * speed;
          f.vy = Math.sin(f.angle) * speed - 0.8; // subtle organic hover under leaves
          f.x += f.vx * dt;
          f.y += f.vy * dt;

          // Keep every firefly strictly bounded inside its assigned forest or under-tree pocket
          if (f.x < minX) {
            f.x = minX;
            f.angle = (Math.random() - 0.5) * 1.2;
          } else if (f.x > maxX) {
            f.x = maxX;
            f.angle = Math.PI + (Math.random() - 0.5) * 1.2;
          }
          if (f.y < minY) {
            f.y = minY;
            f.angle = Math.PI * 0.5 + (Math.random() - 0.5) * 1.2;
          } else if (f.y > maxY) {
            f.y = maxY;
            f.angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.2;
          }

          f.flashTimer = (f.flashTimer + dt) % f.flashInterval;
        }

        // Authentic biological flash curve: quick rise (25%), smooth warm linger (75%), then dark pause
        let glow = 0.05;
        if (f.flashTimer < f.flashDuration) {
          const fp = f.flashTimer / f.flashDuration;
          glow = fp < 0.25 ? 0.05 + (fp / 0.25) * 0.95 : 0.05 + Math.pow(1 - (fp - 0.25) / 0.75, 1.8) * 0.95;
        }

        // Fine, delicate real-life firefly scale (small luminous pinpoint + tight subtle halo)
        const radius = (1.3 + f.depth * 2.1) * (0.75 + glow * 0.42);
        const halo = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
        halo.addColorStop(0, `rgba(255, 255, 236, ${glow * 0.96})`);
        halo.addColorStop(0.26, `rgba(${f.hue}, ${glow * 0.65})`);
        halo.addColorStop(0.62, `rgba(${f.hue}, ${glow * 0.16})`);
        halo.addColorStop(1, `rgba(${f.hue}, 0)`);

        ctx.globalAlpha = 1;
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ro.disconnect();
    };
  }, [isDark]);

  return (
    <motion.canvas
      ref={canvasRef}
      aria-hidden="true"
      initial={false}
      animate={{ opacity: isDark ? 1 : 0 }}
      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    />
  );
}

export function HeroNightAtmosphere({ isDark, onToggleTheme }: HeroNightAtmosphereProps) {
  return (
    <>
      {/* 1. Balanced Moonlit Night Sky Veil (deep midnight in upper sky, translucent over tower/mountains so architecture stays clearly visible) */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isDark ? 1 : 0 }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'radial-gradient(ellipse 46% 34% at 76% 12%, rgba(72, 122, 204, 0.16) 0%, rgba(10, 22, 52, 0.48) 52%, rgba(6, 14, 34, 0.68) 100%), linear-gradient(180deg, rgba(5, 13, 32, 0.72) 0%, rgba(9, 20, 46, 0.52) 28%, rgba(11, 22, 46, 0.24) 56%, rgba(12, 22, 42, 0.14) 80%, rgba(10, 18, 34, 0.18) 100%)',
        }}
      />

      {/* 1b. Pixel-Aligned Photorealistic Moonlit Night Forest & Real-Life Under-Tree Uplighting Layer */}
      <motion.img
        src={NIGHT_LANDSCAPE_PICTURE}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        initial={false}
        animate={{ opacity: isDark ? 1 : 0 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-x-0 z-[3] w-full max-w-none select-none"
        style={{
          top: `${NIGHT_LANDSCAPE_TOP}%`,
          height: `${NIGHT_LANDSCAPE_HEIGHT}%`,
        }}
      />

      {/* 1c. Pixel-Aligned Photorealistic 9 PM Illuminated Condotel Tower & Crystal-Clear Glass Lobby */}
      <motion.img
        src={NIGHT_BUILDING_PICTURE}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        initial={false}
        animate={{ opacity: isDark ? 1 : 0 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute z-[4] max-w-none select-none"
        style={{
          left: `${NIGHT_BUILDING_LEFT}%`,
          top: `${NIGHT_BUILDING_TOP}%`,
          width: `${NIGHT_BUILDING_WIDTH}%`,
          height: `${NIGHT_BUILDING_HEIGHT}%`,
        }}
      />

      {/* 2. Subtle Cool Moonlight Rim hugging the exact Roofline */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isDark ? 0.34 : 0 }}
        transition={{ duration: 1.2 }}
        className="pointer-events-none absolute z-[4] mix-blend-screen"
        style={{
          left: `${(2430 / TW) * 100}%`,
          top: `${(1046 / TH) * 100}%`,
          width: `${(900 / TW) * 100}%`,
          height: `${(32 / TH) * 100}%`,
          background:
            'radial-gradient(ellipse 85% 90% at 72% 65%, rgba(196, 224, 255, 0.38) 0%, rgba(147, 197, 253, 0.1) 55%, transparent 100%)',
          filter: 'blur(5px)',
        }}
      />

      {/* 3. Precision Architectural Ground Fixture Micro-Glints (Trees & Lawn) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[4]">

        {/* Crisp Soil-Level Recessed LED Fixture Glints Under the 4 Foreground Trees (zero fog washout over leaves) */}
        {TREE_FIXTURE_GLINTS.map((tree) => (
          <motion.div
            key={tree.id}
            initial={false}
            animate={isDark ? { opacity: [0, 0.82, 0.72, 0.78] } : { opacity: 0 }}
            transition={
              isDark
                ? { duration: 0.22, delay: tree.onDelay, times: [0, 0.4, 0.65, 1], ease: 'easeOut' }
                : { duration: 0.16, delay: tree.offDelay, ease: 'easeIn' }
            }
            className="absolute -translate-x-1/2 -translate-y-1/2 mix-blend-screen"
            style={{
              left: `${(tree.cx / TW) * 100}%`,
              top: `${(tree.baseY / TH) * 100}%`,
              width: `${(tree.w / TW) * 100}%`,
              height: `${(tree.h / TH) * 100}%`,
              background:
                'radial-gradient(ellipse 56% 52% at 50% 58%, rgba(255, 246, 214, 0.88) 0%, rgba(255, 202, 108, 0.36) 44%, transparent 100%)',
              filter: 'blur(1.5px)',
            }}
          />
        ))}

        {/* Crisp Pinpoint Recessed Lawn-Edge Architectural Accent Glints */}
        {GARDEN_LAWN_LIGHTS.map((b) => (
          <motion.div
            key={b.id}
            initial={false}
            animate={{ opacity: isDark ? 0.72 : 0 }}
            transition={{ duration: 0.2, delay: isDark ? b.onDelay : b.offDelay }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
            style={{
              left: `${(b.cx / TW) * 100}%`,
              top: `${(b.cy / TH) * 100}%`,
              width: `${(52 / TW) * 100}%`,
              height: `${(22 / TH) * 100}%`,
              background:
                'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(255, 248, 220, 0.9) 0%, rgba(255, 206, 114, 0.32) 48%, transparent 100%)',
              filter: 'blur(1.5px)',
            }}
          />
        ))}
      </div>

      {/* 4. Real-Life 60fps Canvas Engine: Stars + Shooting Stars + Bioluminescent Fireflies */}
      <NightSkyCanvas isDark={isDark} />

      {/* 5. Interactive Celestial Sun <-> Moon Button (Upper-Right Sky at cx=4400, cy=420) */}
      <motion.button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          e.currentTarget.blur();
          onToggleTheme();
        }}
        aria-label={isDark ? 'Switch to Light Mode (Sun)' : 'Switch to Dark Mode (Moon)'}
        title={isDark ? 'Click Moon for Light Mode' : 'Click Sun for Dark Mode'}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.92 }}
        className="group pointer-events-auto absolute z-[7] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-0 bg-transparent p-0 outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
        style={{
          left: `${(4400 / TW) * 100}%`,
          top: `${(420 / TH) * 100}%`,
          width: 'clamp(56px, 4.6vw, 84px)',
          height: 'clamp(56px, 4.6vw, 84px)',
        }}
      >
        {/* Outer Celestial Halo */}
        <motion.span
          aria-hidden="true"
          animate={{
            scale: isDark ? [1, 1.1, 1] : [1, 1.15, 1],
            opacity: isDark ? [0.5, 0.8, 0.5] : [0.68, 0.94, 0.68],
          }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -inset-9 rounded-full transition-colors duration-700"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(196, 224, 255, 0.36) 0%, rgba(125, 178, 255, 0.12) 48%, transparent 72%)'
              : 'radial-gradient(circle, rgba(255, 224, 148, 0.65) 0%, rgba(255, 196, 108, 0.24) 48%, transparent 72%)',
          }}
        />

        {/* Morphing Sun / Crescent Moon Disc */}
        <motion.span
          key={isDark ? 'moon-orb' : 'sun-orb'}
          initial={{ rotate: isDark ? -90 : 90, scale: 0.65, opacity: 0.2 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex h-full w-full items-center justify-center rounded-full"
        >
          {isDark ? (
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full drop-shadow-[0_0_24px_rgba(191,219,254,0.85)]"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="moonGrad" cx="35%" cy="35%" r="70%">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="55%" stopColor="#E6F0FF" />
                  <stop offset="100%" stopColor="#A9C8F5" />
                </radialGradient>
                <mask id="crescentMask">
                  <rect width="100" height="100" fill="black" />
                  <circle cx="50" cy="50" r="42" fill="white" />
                  <circle cx="67" cy="37" r="34" fill="black" />
                </mask>
              </defs>
              <g mask="url(#crescentMask)">
                <circle cx="50" cy="50" r="42" fill="url(#moonGrad)" />
                <circle cx="34" cy="44" r="5.5" fill="rgba(148, 179, 224, 0.32)" />
                <circle cx="44" cy="68" r="7" fill="rgba(148, 179, 224, 0.28)" />
                <circle cx="28" cy="60" r="3.5" fill="rgba(148, 179, 224, 0.25)" />
              </g>
            </svg>
          ) : (
            <span
              className="block h-full w-full rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 38% 36%, #FFFDF2 0%, #FFE8A3 48%, #FFCA6B 82%, #F6AE48 100%)',
                boxShadow:
                  '0 0 32px 10px rgba(255, 222, 138, 0.72), 0 0 75px 24px rgba(255, 198, 102, 0.36)',
              }}
            />
          )}
        </motion.span>
      </motion.button>
    </>
  );
}
