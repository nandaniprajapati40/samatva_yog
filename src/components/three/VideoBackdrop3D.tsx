import { Suspense, lazy, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { useMotionPreferences } from '../../context/MotionContext';
import { WebGLErrorBoundary, detectWebGLSupport } from './webglUtils';

const VideoBackdrop3DWebGL = lazy(() => import('./VideoBackdrop3DWebGL'));

export interface VideoBackdrop3DProps {
  videoSrc: string;
  playbackRate?: number;
  pointerRef?: MutableRefObject<{ x: number; y: number }>;
  className?: string;
}

/**
 * Visibility-gated 3D WebGL background video stage that plays only when visible and
 * motion is active, falling back cleanly to a muted HTML5 <video> without poster images.
 */
export function VideoBackdrop3D({
  videoSrc,
  playbackRate = 0.65,
  pointerRef,
  className = '',
}: VideoBackdrop3DProps): JSX.Element {
  const { isMotionPaused } = useMotionPreferences();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [hasWebGLError, setHasWebGLError] = useState(false);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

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
  const showWebGL = isActive && webglAvailable && !hasWebGLError;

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
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#191C2E] ${className}`}
    >
      <video
        ref={setVideoEl}
        key={videoSrc}
        src={videoSrc}
        muted
        loop
        playsInline
        preload="metadata"
        className={`h-full w-full object-cover transition-opacity duration-700 ${
          showWebGL ? 'opacity-0' : isActive ? 'opacity-100' : 'opacity-65'
        }`}
      />

      {showWebGL && (
        <div className="absolute inset-0">
          <WebGLErrorBoundary fallback={null} onError={() => setHasWebGLError(true)}>
            <Suspense fallback={null}>
              <VideoBackdrop3DWebGL
                videoEl={videoEl}
                pointerRef={pointerRef}
                onContextLost={() => setHasWebGLError(true)}
              />
            </Suspense>
          </WebGLErrorBoundary>
        </div>
      )}
    </div>
  );
}
