import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useMotionPreferences } from '../../context/MotionContext';
import { VideoBackdrop3D } from '../three/VideoBackdrop3D';
import { useCursorDepth } from './CinematicPrimitives';

export type BackdropTone = 'dark' | 'ivory' | 'warm';

/**
 * Scroll-triggered 3D background media stage using the user's real photos or slow-motion
 * 3D WebGL video with smooth camera zoom, parallax depth, and tonal scrims for readability.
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
  const pointerRef = useRef({ x: 0, y: 0 });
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
    if (!videoSrc) {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
      return;
    }

    pointerRef.current.x = cursorX.get() * 2;
    pointerRef.current.y = cursorY.get() * -2;
    const unsubX = cursorX.on('change', (v) => {
      pointerRef.current.x = v * 2;
    });
    const unsubY = cursorY.on('change', (v) => {
      pointerRef.current.y = v * -2;
    });

    return () => {
      unsubX();
      unsubY();
    };
  }, [videoSrc, cursorX, cursorY]);

  const scrimOverlay =
    tone === 'dark'
      ? videoSrc
        ? 'bg-[#1E2236]/35'
        : 'bg-[#1E2236]/80 backdrop-blur-[3px]'
      : tone === 'warm'
        ? 'bg-[#EFE8DA]/88 backdrop-blur-[4px]'
        : 'bg-ivory/90 backdrop-blur-[4px]';

  const radialOverlay =
    tone === 'dark'
      ? videoSrc
        ? 'radial-gradient(circle at 75% 40%, rgba(196, 119, 91, 0.14), rgba(24, 27, 44, 0.58) 72%)'
        : 'radial-gradient(circle at 75% 40%, rgba(196, 119, 91, 0.14), rgba(24, 27, 44, 0.88) 72%)'
      : tone === 'warm'
        ? 'radial-gradient(circle at 25% 50%, rgba(239, 232, 218, 0.72), rgba(239, 232, 218, 0.96) 75%)'
        : 'radial-gradient(circle at 75% 40%, rgba(245, 240, 231, 0.72), rgba(245, 240, 231, 0.96) 75%)';

  return (
    <div
      ref={backdropRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {videoSrc ? (
        <VideoBackdrop3D
          videoSrc={videoSrc}
          playbackRate={playbackRate}
          pointerRef={pointerRef}
        />
      ) : imageSrc ? (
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
          <img
            src={imageSrc}
            alt={imageAlt}
            className="h-full w-full object-cover object-center"
          />
        </motion.div>
      ) : null}

      {!videoSrc && (
        <>
          <div className={`absolute inset-0 ${scrimOverlay}`} />
          <div className="absolute inset-0" style={{ background: radialOverlay }} />
        </>
      )}
    </div>
  );
}
