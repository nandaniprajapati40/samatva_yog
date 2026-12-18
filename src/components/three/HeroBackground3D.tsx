import { Suspense, lazy, useEffect, useState, type MutableRefObject } from 'react';
import { useMotionPreferences } from '../../context/MotionContext';
import { WebGLErrorBoundary, detectWebGLSupport } from './webglUtils';

const HeroBackground3DWebGL = lazy(() => import('./HeroBackground3DWebGL'));

export interface HeroBackground3DProps {
  imageSrc: string;
  imageAlt: string;
  videoSrc: string;
  isAwakened: boolean;
  isSlowMo?: boolean;
  playRetryKey?: number;
  pointerRef: MutableRefObject<{ x: number; y: number }>;
  className?: string;
}

/**
 * Full-bleed Hero background that auto-awakens into a live 3D WebGL video + curved
 * depth stage when motion is enabled, falling back cleanly when paused or WebGL is unavailable.
 */
export function HeroBackground3D({
  imageSrc,
  imageAlt,
  videoSrc,
  isAwakened,
  isSlowMo = true,
  playRetryKey = 0,
  pointerRef,
  className = '',
}: HeroBackground3DProps) {
  const { isMotionPaused } = useMotionPreferences();
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [hasWebGLError, setHasWebGLError] = useState(false);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const activeAwakened = isAwakened && !isMotionPaused;

  useEffect(() => {
    if (!videoEl) return;
    const rate = isSlowMo ? 0.65 : 1;
    videoEl.defaultPlaybackRate = rate;
    videoEl.playbackRate = rate;
    videoEl.muted = true;

    if (!activeAwakened) {
      if (!videoEl.paused) videoEl.pause();
      return;
    }

    if (!videoEl.paused && playRetryKey > 0) {
      return;
    }

    videoEl.play().catch(() => {
      // Browser autoplay policy may defer playback until direct interaction
    });
  }, [videoEl, activeAwakened, isSlowMo, videoSrc, playRetryKey]);

  // A first interaction is a reliable autoplay retry point on browsers that
  // defer muted media until the visitor has interacted with the page.
  useEffect(() => {
    if (!videoEl || !activeAwakened) return;

    const retryPlayback = () => {
      if (videoEl.paused) videoEl.play().catch(() => {});
    };

    window.addEventListener('pointerdown', retryPlayback, { passive: true });
    window.addEventListener('touchstart', retryPlayback, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', retryPlayback);
      window.removeEventListener('touchstart', retryPlayback);
    };
  }, [videoEl, activeAwakened]);

  const showWebGL = !isMotionPaused && webglAvailable && !hasWebGLError;

  return (
    <div
      data-testid="hero-background-3d"
      data-awakened={String(activeAwakened)}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#191C2E] ${className}`}
    >
      {/* Crisp baseline & fallback layer (also visible instantly while WebGL suspends) */}
      <div
        className={`absolute inset-0 transition-transform duration-1000 ease-out ${
          activeAwakened ? 'scale-105' : 'scale-100'
        }`}
      >
        <img
          src={imageSrc}
          alt={imageAlt}
          className="h-full w-full object-cover object-center opacity-75"
        />

        <video
          ref={setVideoEl}
          key={videoSrc}
          src={videoSrc}
          poster={imageSrc}
          muted
          loop
          playsInline
          preload="auto"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            activeAwakened && !showWebGL ? 'opacity-80' : 'opacity-0'
          }`}
        />
      </div>

      {/* Live 3D WebGL Spatial Stage when supported & motion enabled */}
      {showWebGL && (
        <div className="absolute inset-0">
          <WebGLErrorBoundary fallback={null} onError={() => setHasWebGLError(true)}>
            <Suspense fallback={null}>
              <HeroBackground3DWebGL
                imageSrc={imageSrc}
                videoEl={videoEl}
                isAwakened={activeAwakened}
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
