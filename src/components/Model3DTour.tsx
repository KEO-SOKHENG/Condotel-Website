import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, RotateCcw, X } from 'lucide-react';
import * as THREE from 'three';

interface Model3DTourProps {
  onClose: () => void;
  onBrowse: () => void;
}

const FLIGHT_SECONDS = 7;
// Optional 360° photo (2:1). When the file exists, the flight ends inside it.
const PANORAMA = '/images/360/living.jpg';

/** Builds the residence from boxes: podium, one open living-room floor, tower above. */
function buildScene(scene: THREE.Scene) {
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const key = `${color}${JSON.stringify(extra)}`;
    let m = materials.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
      materials.set(key, m);
    }
    return m;
  };

  const add = <T extends THREE.Object3D>(object: T, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  };
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D) =>
    add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, parent);
  const cylinder = (top: number, bottom: number, h: number, m: THREE.Material, x: number, y: number, z: number) =>
    add(new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, 20), m), x, y, z);
  const ball = (r: number, m: THREE.Material, x: number, y: number, z: number) =>
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m), x, y, z);

  const brick = mat(0x4a403b);
  const steel = mat(0x1d2127, { roughness: 0.5, metalness: 0.4 });
  const lit = mat(0xffd9a0, { emissive: 0xffb866, emissiveIntensity: 0.55 });
  const dark = mat(0x3d4f66, { roughness: 0.15, metalness: 0.6 });
  const leaf = mat(0x56703f, { flatShading: true });
  const wood = mat(0xa9805a, { roughness: 0.6 });
  const plaster = mat(0xeae3d8);
  const fabric = mat(0xf1ece3, { roughness: 1 });
  const accent = mat(0xc9854a, { roughness: 1 });

  // A facade window: steel frame, glass or lamp light, one mullion.
  const window_ = (x: number, y: number, z: number, w: number, h: number, on: boolean) => {
    box(w, h, 0.12, steel, x, y, z);
    box(w - 0.22, h - 0.22, 0.14, on ? lit : dark, x, y, z + 0.01);
    box(0.08, h - 0.22, 0.18, steel, x, y, z + 0.02);
  };
  const tree = (x: number, y: number, z: number, s: number) => {
    cylinder(0.08 * s, 0.14 * s, 1.2 * s, wood, x, y + 0.6 * s, z);
    ball(0.7 * s, leaf, x, y + 1.5 * s, z);
    ball(0.5 * s, leaf, x + 0.4 * s, y + 1.2 * s, z + 0.2 * s);
  };

  box(200, 1, 200, mat(0x3f4a42), 0, -0.55, 0);

  // Podium (two storeys)
  box(18, 8, 11, brick, 0, 4, -0.5);
  for (let floor = 0; floor < 2; floor++) {
    for (let col = -3; col <= 3; col++) window_(col * 2.4, 2 + floor * 3.8, 5.05, 1.7, 2.8, (col + floor) % 3 !== 0);
  }

  // Terrace deck with planters and glass rail; the middle is left clear for the flight.
  box(19, 0.3, 14, steel, 0, 7.85, 1);
  for (const x of [-8, -6.6, -5.4, 5.4, 6.6, 8]) ball(0.55, leaf, x, 8.4, 7.2);
  tree(-7.6, 8, 6.2, 1.2);
  tree(7.6, 8, 6.2, 1.2);
  const railGlass = mat(0xbcd4e6, { transparent: true, opacity: 0.25, roughness: 0.1 });
  for (const x of [-6.5, 6.5]) box(6, 0.8, 0.06, railGlass, x, 8.4, 7.9);

  // Living room shell
  box(12, 0.08, 10, wood, 0, 8.03, 0);
  box(2, 4, 10, brick, -7, 10, 0);
  box(2, 4, 10, brick, 7, 10, 0);
  box(0.1, 4, 10, plaster, -5.95, 10, 0);
  box(0.1, 4, 10, plaster, 5.95, 10, 0);
  box(12.4, 0.3, 10.4, plaster, 0, 12.1, 0);
  box(16, 4, 0.4, plaster, 0, 10, -5.1);
  box(6.4, 3, 0.1, mat(0x8fa9c4, { emissive: 0xf2b48a, emissiveIntensity: 0.35 }), 0, 9.9, -4.86);
  for (const x of [-3.2, -1.07, 1.07, 3.2]) box(0.1, 3.1, 0.16, steel, x, 9.9, -4.82);
  for (const x of [-3.9, 3.9]) box(1.1, 3.5, 0.25, fabric, x, 9.8, -4.7);

  // Furniture
  box(5.4, 0.04, 4.6, mat(0xd8cfc0), 0, 8.09, -1.2);
  box(1.3, 0.5, 4, fabric, 3.6, 8.4, -1.4);
  box(0.4, 0.9, 4, fabric, 4.3, 8.85, -1.4);
  for (const z of [-2.6, -1.2, 0]) box(0.3, 0.55, 0.8, z === -1.2 ? accent : plaster, 3.95, 9, z);
  for (const z of [-2.9, -0.4]) {
    box(1.3, 0.45, 1.2, fabric, -3.1, 8.4, z);
    box(0.35, 0.9, 1.2, fabric, -3.75, 8.85, z);
  }
  cylinder(1.1, 1.1, 0.12, wood, 0, 8.55, -1.4);
  cylinder(0.25, 0.4, 0.45, steel, 0, 8.3, -1.4);
  cylinder(0.18, 0.12, 0.4, plaster, 0, 8.82, -1.4);
  ball(0.28, leaf, 0, 9.2, -1.4);
  box(0.12, 1.5, 2.8, steel, -5.82, 10.2, -1.4);
  box(0.6, 0.6, 3.6, plaster, -5.6, 8.5, -1.4);
  for (const z of [-2.2, -0.2]) box(0.06, 1.4, 1.1, mat(0x8d7f6d), 5.86, 10.4, z);
  cylinder(0.45, 0.3, 0.6, steel, -4.8, 8.35, -4.1);
  ball(0.6, leaf, -4.8, 9.2, -4.1);
  ball(0.45, leaf, -4.6, 9.8, -4.1);

  // Lamps
  cylinder(0.04, 0.04, 1.8, steel, 4.8, 8.9, -3.8);
  cylinder(0.3, 0.45, 0.55, lit, 4.8, 10, -3.8);
  cylinder(0.02, 0.02, 0.8, steel, 0, 11.6, -1.4);
  const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.04, 8, 40), steel), 0, 11.2, -1.4);
  ring.rotation.x = Math.PI / 2;
  const bulb = mat(0xfff1d6, { emissive: 0xffd9a0, emissiveIntensity: 1.6 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ball(0.12, bulb, Math.cos(a) * 0.8, 11.3, -1.4 + Math.sin(a) * 0.8);
  }
  for (const [x, y, z, power] of [[0, 11, -1.4, 28], [4.6, 10, -3.6, 8], [-3, 11.2, 2, 10]]) {
    const light = new THREE.PointLight(0xffc58a, power, 14, 2);
    light.position.set(x, y, z);
    scene.add(light);
  }

  // Sliding glass doors: two fixed side bays and two leaves that part.
  const glass = mat(0xbcd4e6, { transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.3 });
  const door = (x: number) => {
    const leafGroup = add(new THREE.Group(), x, 10, 5.1);
    box(2.95, 3.8, 0.04, glass, 0, 0, 0, leafGroup);
    for (const side of [-1.48, 1.48]) box(0.08, 3.9, 0.12, steel, side, 0, 0, leafGroup);
    for (const edge of [-1.92, 1.92]) box(3, 0.08, 0.12, steel, 0, edge, 0, leafGroup);
    return leafGroup;
  };
  door(-4.5);
  door(4.5);
  const leftDoor = door(-1.5);
  const rightDoor = door(1.5);

  // Stepped tower above
  const levels = [
    { y: 14.1, width: 14 },
    { y: 17.5, width: 13 },
    { y: 20.9, width: 11.5 },
    { y: 24.3, width: 9.5 },
  ];
  levels.forEach(({ y, width }, floor) => {
    box(width, 3.4, 9, brick, 0, y, -0.5);
    box(width + 1.4, 0.22, 10.6, steel, 0, y - 1.65, -0.2);
    box(width + 1.3, 0.6, 0.05, railGlass, 0, y - 1.25, 5.05);
    const count = Math.floor(width / 2.2);
    for (let i = 0; i < count; i++) {
      window_((i - (count - 1) / 2) * 2.15, y, 4.05, 1.8, 2.9, (i + floor * 2) % 4 !== 1);
    }
  });
  tree(-3, 26, 0, 0.8);
  tree(3, 26, 0, 0.8);

  return (open: number) => {
    leftDoor.position.x = -1.5 - 2.9 * open;
    rightDoor.position.x = 1.5 + 2.9 * open;
    leftDoor.position.z = rightDoor.position.z = 5.1 + 0.15 * Math.min(open * 4, 1);
  };
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (t: number) => Math.min(Math.max(t, 0), 1);

export default function Model3DTour({ onClose, onBrowse }: Model3DTourProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<number | null>(null);
  const [arrived, setArrived] = useState(false);
  const [inPanorama, setInPanorama] = useState(false);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setArrived(true); // No WebGL: keep the card and its buttons usable.
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xcdb8b4, 70, 130);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
    const setDoors = buildScene(scene);

    scene.add(new THREE.HemisphereLight(0xbcd2f0, 0x5a4a3a, 1.2));
    const sun = new THREE.DirectionalLight(0xffc9a0, 2.2);
    sun.position.set(-25, 35, 30);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 35, bottom: -20, far: 120 });
    sun.shadow.normalBias = 0.05;
    scene.add(sun);

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      // Widen the view on tall screens so the room is not cropped.
      camera.fov = w < h ? 72 : 50;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onPointer);

    // The photo is wrapped on the inside of a sphere around the camera.
    const panoScene = new THREE.Scene();
    let panorama: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial> | null = null;
    let disposed = false;
    new THREE.TextureLoader().load(
      PANORAMA,
      (texture) => {
        if (disposed) return texture.dispose();
        texture.colorSpace = THREE.SRGBColorSpace;
        const sphere = new THREE.SphereGeometry(50, 64, 40);
        sphere.scale(-1, 1, 1);
        panorama = new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
        panoScene.add(panorama);
      },
      undefined,
      () => {}, // No photo yet: stay in the modelled room.
    );

    // Drag to turn around inside the photo.
    // Start facing the sofa and the city windows.
    const view = { yaw: 2.45, pitch: -0.08 };
    let grab: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      grab = { x: e.clientX, y: e.clientY };
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onDrag = (e: PointerEvent) => {
      if (!grab) return;
      view.yaw -= (e.clientX - grab.x) * 0.004;
      view.pitch = Math.min(Math.max(view.pitch + (e.clientY - grab.y) * 0.004, -1.2), 1.2);
      grab = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      grab = null;
    };
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onDrag);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointercancel', onUp);

    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-22, 20, 48),
      new THREE.Vector3(-6, 14, 32),
      new THREE.Vector3(0, 10.4, 15),
      new THREE.Vector3(0, 10.1, 4.4),
    ]);
    const lookFrom = new THREE.Vector3(0, 13, 0);
    const lookTo = new THREE.Vector3(0, 9.5, -3);
    const target = new THREE.Vector3();
    const smooth = { x: 0, y: 0 };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let done = false;
    let showing = false;

    renderer.setAnimationLoop((now) => {
      startRef.current ??= now;
      const t = reduced ? 1 : clamp((now - startRef.current) / (FLIGHT_SECONDS * 1000));
      path.getPoint(ease(t), camera.position);
      setDoors(ease(clamp((t - 0.45) / 0.3)));
      smooth.x += (pointer.x - smooth.x) * 0.05;
      smooth.y += (pointer.y - smooth.y) * 0.05;
      target.lerpVectors(lookFrom, lookTo, ease(t));
      target.x += smooth.x * 7;
      target.y -= smooth.y * 3;
      camera.lookAt(target);
      const inside = t >= 1 && panorama !== null;
      const fov = inside ? 78 : camera.aspect < 1 ? 72 : 50;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      if (inside) {
        camera.position.set(0, 0, 0);
        camera.rotation.set(view.pitch, view.yaw, 0, 'YXZ');
      }
      renderer.toneMapping = inside ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping;
      renderer.render(inside ? panoScene : scene, camera);
      if (showing !== inside) {
        showing = inside;
        setInPanorama(inside);
      }
      if (done !== t >= 1) {
        done = t >= 1;
        setArrived(done);
      }
    });

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      disposed = true;
      panorama?.geometry.dispose();
      panorama?.material.map?.dispose();
      panorama?.material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      startRef.current = null;
    };
  }, []);

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="3D residence tour"
      tabIndex={-1}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="fixed inset-0 z-[200] bg-gradient-to-b from-[#6f93bd] via-[#cdb8b4] to-[#f0c9a2] text-white outline-none"
    >
      <div ref={mountRef} className="absolute inset-0 overflow-hidden" />

      <button
        type="button"
        onClick={onClose}
        aria-label="Close tour"
        className="absolute top-4 right-4 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-black/30 backdrop-blur-md hover:bg-white/20 md:top-6 md:right-6"
      >
        <X className="h-5 w-5" />
      </button>

      {arrived ? (
        <div className="absolute bottom-4 left-4 w-[min(360px,calc(100%-2rem))] rounded-2xl border border-white/15 bg-black/55 p-5 backdrop-blur-xl md:bottom-8 md:left-8">
          <h2 className="text-2xl font-semibold tracking-tight">The living room</h2>
          <p className="mt-2 text-sm leading-relaxed text-white/80">{inPanorama ? 'Drag to look all the way around.' : 'Move your mouse to look around the room.'}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onBrowse}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:bg-white/85"
            >
              View listings
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                startRef.current = null;
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/40 px-4 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={onBrowse}
          className="absolute right-4 bottom-4 cursor-pointer rounded-full border border-white/40 bg-black/30 px-4 py-2 text-xs font-semibold backdrop-blur-md hover:bg-white/20 md:right-8 md:bottom-8"
        >
          Skip
        </button>
      )}
    </div>,
    document.body,
  );
}
