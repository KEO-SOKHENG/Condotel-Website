import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface PanoramaViewProps {
  src: string;
  onReady: () => void;
}

/**
 * The room picture is taken from the spot where the fly-in video stops, with the same lens,
 * so its first view is the video's last frame. It is curved around the camera from LEFT to
 * RIGHT (0 is straight ahead) and reaches TALL x its distance above and below eye level.
 */
const LEFT = THREE.MathUtils.degToRad(-67.4);
const RIGHT = THREE.MathUtils.degToRad(72);
const TALL = 0.67;
const VIDEO = { width: 2688, height: 1536, distance: 1344 };

/** Drag to look around the room. */
export default function PanoramaView({ src, onReady }: PanoramaViewProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer();
    } catch {
      return; // No WebGL: the video's last frame stays on screen.
    }
    const canvas = renderer.domElement;
    renderer.setPixelRatio(2); // Drawn large on every screen, so the room is as sharp as the video.
    canvas.style.touchAction = 'none';
    canvas.style.cursor = 'grab';
    mount.appendChild(canvas);

    const radius = 50;
    const geometry = new THREE.CylinderGeometry(radius, radius, radius * TALL * 2, 128, 1, true, Math.PI + LEFT, RIGHT - LEFT);
    geometry.scale(-1, 1, 1); // Show the inside face.
    const material = new THREE.MeshBasicMaterial();
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(geometry, material));
    const lens = THREE.MathUtils.radToDeg(Math.atan(VIDEO.height / 2 / VIDEO.distance) * 2);
    const camera = new THREE.PerspectiveCamera(lens, VIDEO.width / VIDEO.height, 0.1, 100);

    // Angles in radians: yaw to the right, pitch up. The view glides after the goal.
    const goal = { yaw: 0, pitch: 0 };
    const view = { yaw: 0, pitch: 0 };
    // How far the screen's edges are from the middle of the view, at distance 1.
    const edge = { side: 1, top: 1, bottom: 1 };
    let focal = 1;

    // Stops the goal where the picture ends, so its edges never show.
    const clampGoal = () => {
      const tallest = Math.atan(TALL);
      goal.pitch = THREE.MathUtils.clamp(goal.pitch, Math.atan(edge.bottom) - tallest, tallest - Math.atan(edge.top));
      const tilt = Math.sin(goal.pitch);
      const reach = Math.atan(edge.side / (Math.cos(goal.pitch) - Math.max(edge.top * tilt, -edge.bottom * tilt)));
      goal.yaw = THREE.MathUtils.clamp(goal.yaw, LEFT + reach, RIGHT - reach);
    };
    const draw = () => {
      camera.rotation.set(view.pitch, -view.yaw, 0, 'YXZ');
      renderer.render(scene, camera);
    };

    let frameId = 0;
    let lastTime = 0;
    const glide = (now: number) => {
      const step = 1 - Math.exp(-Math.max(now - lastTime, 0) / 90);
      lastTime = now;
      view.yaw += (goal.yaw - view.yaw) * step;
      view.pitch += (goal.pitch - view.pitch) * step;
      draw();
      const left = Math.abs(goal.yaw - view.yaw) + Math.abs(goal.pitch - view.pitch);
      frameId = left > 1e-4 ? requestAnimationFrame(glide) : 0;
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      // Laid out like the video: object-cover, object-bottom.
      const scale = Math.max(w / VIDEO.width, h / VIDEO.height);
      const fullWidth = VIDEO.width * scale;
      const fullHeight = VIDEO.height * scale;
      focal = VIDEO.distance * scale;
      edge.side = w / 2 / focal;
      edge.top = (h - fullHeight / 2) / focal;
      edge.bottom = fullHeight / 2 / focal;
      renderer.setSize(w, h);
      camera.setViewOffset(fullWidth, fullHeight, (fullWidth - w) / 2, fullHeight - h, w, h);
      clampGoal();
      Object.assign(view, goal);
      draw();
    };

    let disposed = false;
    new THREE.TextureLoader().load(src, (texture) => {
      if (disposed) return texture.dispose();
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      material.map = texture;
      material.needsUpdate = true;
      draw();
      onReady();
    });

    let grab: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      grab = { x: e.clientX, y: e.clientY };
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!grab) return;
      // The room follows the pointer, a little faster than the hand.
      goal.yaw -= ((e.clientX - grab.x) / focal) * 1.3;
      goal.pitch += ((e.clientY - grab.y) / focal) * 1.3;
      grab = { x: e.clientX, y: e.clientY };
      clampGoal();
      if (!frameId) {
        lastTime = performance.now();
        frameId = requestAnimationFrame(glide);
      }
    };
    const onUp = () => {
      grab = null;
      canvas.style.cursor = 'grab';
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', resize);
    resize();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      geometry.dispose();
      material.map?.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [src, onReady]);

  return <div ref={mountRef} className="absolute inset-0 overflow-hidden" />;
}
