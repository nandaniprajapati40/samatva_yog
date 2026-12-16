import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useMotionPreferences } from '../../context/MotionContext';
import { useCursorDepth } from './CinematicPrimitives';

export type BackdropTone = 'dark' | 'ivory' | 'warm';

/**
 * Scroll-triggered 3D background media stage using the user's real photos or slow-motion
 * video with smooth camera zoom, parallax depth, and tonal scrims for effortless readability.
 */
export function CinematicMediaBackdrop({
  imageSrc,
  imageAlt = '',
  videoSrc,
  tone = 'ivory',
  zoomDirection = 'in',
  playbackRate = 0.65,
  targetRef: _targetRef,
  className = '',
}: {
  imageSrc?: string;
  imageAlt?: string;
  videoSrc?: string;
  tone?: BackdropTone;
  zoomDirection?: 'in' | 'out';
  playbackRate?: number;
  targetRef?: React.RefObject<HTMLElement>;
  className?: string;
}) {
  const { isMotionPaused } = useMotionPreferences();
  const backdropRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { x: cursorX, y: cursorY } = useCursorDepth(1);

  const { scrollYProgress } = useScroll({
    target: backdropRef,
    offset: ['start end', 'end start'],
  });

  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    zoomDirection === 'in' ? [1.0, 1.07, 1.12] : [1.13, 1.06, 1.0]
  );
  const scrollY = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);
  const mouseX = useTransform(cursorX, (v) => v * -18);
  const mouseY = useTransform(cursorY, (v) => v * -14);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !videoSrc) return;
    el.playbackRate = playbackRate;
    if (isMotionPaused) {
      if (!el.paused) el.pause();
    } else {
      el.play().catch(() => {
        // Autoplay may be deferred by browser policy until interaction
      });
    }
  }, [isMotionPaused, videoSrc, playbackRate]);

  const scrimOverlay =
    tone === 'dark'
      ? 'bg-[#1E2236]/80 backdrop-blur-[3px]'
      : tone === 'warm'
        ? 'bg-[#EFE8DA]/88 backdrop-blur-[4px]'
        : 'bg-ivory/90 backdrop-blur-[4px]';

  const radialOverlay =
    tone === 'dark'
      ? 'radial-gradient(circle at 75% 40%, rgba(196, 119, 91, 0.14), rgba(24, 27, 44, 0.88) 72%)'
      : tone === 'warm'
        ? 'radial-gradient(circle at 25% 50%, rgba(239, 232, 218, 0.72), rgba(239, 232, 218, 0.96) 75%)'
        : 'radial-gradient(circle at 75% 40%, rgba(245, 240, 231, 0.72), rgba(245, 240, 231, 0.96) 75%)';

  return (
    <div
      ref={backdropRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <motion.div
        style={
          isMotionPaused
            ? undefined
            : {
                scale,
                y: scrollY,
                x: mouseX,
                translateY: mouseY,
              }
        }
        className="absolute -inset-6"
      >
        {videoSrc ? (
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            loop
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : imageSrc ? (
          <img
            src={imageSrc}
            alt={imageAlt}
            className="h-full w-full object-cover object-center"
          />
        ) : null}
      </motion.div>

      <div className={`absolute inset-0 ${scrimOverlay}`} />
      <div className="absolute inset-0" style={{ background: radialOverlay }} />
    </div>
  );
}
