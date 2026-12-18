import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { useMotionPreferences } from '../../context/MotionContext';

export interface VideoBackdrop3DProps {
  videoSrc: string;
  playbackRate?: number;
  pointerRef?: MutableRefObject<{ x: number; y: number }>;
  className?: string;
}

/**
 * Visibility-gated background video that plays only when visible and motion is
 * active, rendering the clean original HTML5 <video> without WebGL or overlay layers.
 */
export function VideoBackdrop3D({
  videoSrc,
  playbackRate = 0.65,
  className = '',
}: VideoBackdrop3DProps): JSX.Element {
  const { isMotionPaused } = useMotionPreferences();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (latest) {
          setIsVisible(latest.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  const isActive = !isMotionPaused && isVisible;

  useEffect(() => {
    if (!videoEl) return;
    videoEl.defaultPlaybackRate = playbackRate;
    videoEl.playbackRate = playbackRate;
    videoEl.muted = true;

    if (!isActive) {
      if (!videoEl.paused) videoEl.pause();
      return;
    }

    // key={videoSrc} remounts <video> and updates videoEl when videoSrc changes
    videoEl.play().catch(() => {
      // Browser autoplay policy may defer playback until direct interaction
    });
  }, [videoEl, playbackRate, isActive]);

  useEffect(() => {
    if (!videoEl || !isActive) return;

    const retryPlayOnGesture = () => {
      if (videoEl.paused) {
        videoEl.play().catch(() => {
          // Browser autoplay policy may still reject non-trusted events
        });
      }
    };

    window.addEventListener('pointerdown', retryPlayOnGesture, { passive: true });
    window.addEventListener('touchstart', retryPlayOnGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', retryPlayOnGesture);
      window.removeEventListener('touchstart', retryPlayOnGesture);
    };
  }, [videoEl, isActive]);

  return (
    <div
      ref={containerRef}
      data-testid="video-backdrop-3d"
      data-visible={String(isVisible)}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <video
        ref={setVideoEl}
        key={videoSrc}
        src={videoSrc}
        muted
        loop
        playsInline
        preload="metadata"
        className="h-full w-full object-cover opacity-100"
      />
    </div>
  );
}
