import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { ArrowRight, RotateCcw, X } from 'lucide-react';
import { FIRST_FRAME, TOUR_VIDEO } from './heroFrame';

const PanoramaView = lazy(() => import('./PanoramaView'));
const PANORAMA = '/images/360/living.jpg';
// The tour fades in over the home picture before the camera starts moving.
const START_SECONDS = 0.45;

interface FlyInTourProps {
  onClose: () => void;
  onBrowse: () => void;
}

/** Camera flight video into the living room, where the visitor can then look around. */
export function FlyInTour({ onClose, onBrowse }: FlyInTourProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [ended, setEnded] = useState(false);
  const [roomReady, setRoomReady] = useState(false);
  const startTimer = useRef(0);
  const [flying, setFlying] = useState(false);
  const showRoom = useCallback(() => setRoomReady(true), []);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    startTimer.current = window.setTimeout(play, START_SECONDS * 1000);
    return () => {
      clearTimeout(startTimer.current);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  // On window: focus is lost when the focused button is removed.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // If the browser refuses to play, still offer the card and its buttons.
  function play() {
    // Fetch the room while the video plays, so nothing waits at the end.
    void import('./PanoramaView');
    new Image().src = PANORAMA;
    setFlying(true);
    videoRef.current?.play().catch(() => setEnded(true));
  }

  function replay() {
    const video = videoRef.current;
    if (!video) return;
    setEnded(false);
    setRoomReady(false);
    setFlying(false);
    video.currentTime = 0;
    // One moment top-aligned first, so the move to the bottom starts over too.
    startTimer.current = window.setTimeout(play, 50);
  }

  return createPortal(
    <motion.div
      ref={dialogRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: START_SECONDS, ease: 'easeInOut' }}
      role="dialog"
      aria-modal="true"
      aria-label="Residence fly-in tour"
      tabIndex={-1}
      className="fixed inset-0 z-[200] overflow-hidden text-white outline-none"
    >
      {/* Sits under the video. Its first view is the video's last frame, so the swap can't be seen. */}
      {ended && (
        <Suspense fallback={null}>
          <PanoramaView src={PANORAMA} onReady={showRoom} />
        </Suspense>
      )}

      {/* At full size the video fills the screen exactly, which the room view relies on. */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-10"
        animate={{ opacity: roomReady ? 0 : 1 }}
        // Back at once on Replay, or the home page would show through.
        transition={{ duration: roomReady ? 0.6 : 0, ease: 'easeInOut' }}
      >
        <video
          ref={videoRef}
          src={TOUR_VIDEO}
          poster={FIRST_FRAME}
          muted
          playsInline
          preload="auto"
          onEnded={() => setEnded(true)}
          onError={() => setEnded(true)}
          // Starts top-aligned like the home picture, ends bottom-aligned like the room view.
          className={`absolute inset-0 h-full w-full object-cover ${flying || ended ? 'object-bottom transition-[object-position] duration-[3800ms] ease-in-out' : 'object-top'}`}
        />
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: START_SECONDS }}
        type="button"
        onClick={onClose}
        aria-label="Close tour"
        className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-black/30 backdrop-blur-md hover:bg-white/20 md:top-6 md:right-6"
      >
        <X className="h-5 w-5" />
      </motion.button>

      {ended ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
          className="absolute bottom-4 left-4 z-20 rounded-2xl border border-white/15 bg-black/55 p-5 backdrop-blur-xl md:bottom-8 md:left-8"
        >
          <h2 className="text-2xl font-semibold tracking-tight">The living room</h2>
          {/* Keeps its place while hidden, so the card never changes size. */}
          <p className={`mt-1 text-sm text-white/80 transition-opacity duration-500 ${roomReady ? '' : 'invisible opacity-0'}`}>
            Drag to look around the room.
          </p>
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
              onClick={replay}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/40 px-4 py-2 text-xs font-semibold hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Replay
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: START_SECONDS }}
          type="button"
          onClick={() => {
            clearTimeout(startTimer.current);
            videoRef.current?.pause();
            setEnded(true);
          }}
          className="absolute right-4 bottom-4 z-20 cursor-pointer rounded-full border border-white/40 bg-black/30 px-4 py-2 text-xs font-semibold backdrop-blur-md hover:bg-white/20 md:right-8 md:bottom-8"
        >
          Skip
        </motion.button>
      )}
    </motion.div>,
    document.body,
  );
}
