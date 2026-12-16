import { Suspense, lazy, useEffect, useState } from 'react';
import { motion, useTransform } from 'framer-motion';
import { useMotionPreferences } from '../../context/MotionContext';
import { WebGLErrorBoundary, detectWebGLSupport } from '../three/webglUtils';
import { useCursorDepth } from './CinematicPrimitives';

const LiquidMorphBackdropWebGL = lazy(() => import('./LiquidMorphBackdropWebGL'));

function StaticPhotoBackdrop({
  src,
  alt,
  isMotionPaused,
}: {
  src: string;
  alt: string;
  isMotionPaused: boolean;
}) {
  const { x, y } = useCursorDepth(1);
  const translateX = useTransform(x, (v) => v * -24);
  const translateY = useTransform(y, (v) => v * -18);

  return (
    <motion.div
      style={isMotionPaused ? undefined : { x: translateX, y: translateY, scale: 1.05 }}
      className="h-full w-full"
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover object-center transition-opacity duration-700"
      />
    </motion.div>
  );
}

/**
 * Full-screen cinematic backdrop rendering original photography through a subtle
 * WebGL liquid-morph shader during chapter transitions (settling undistorted at rest),
 * optionally layered with a slow-motion ambient background video.
 */
export function LiquidMorphBackdrop({
  imageSrc,
  imageAlt,
  ambientVideoSrc,
  showAmbientVideo = false,
  className = '',
}: {
  imageSrc: string;
  imageAlt: string;
  ambientVideoSrc?: string;
  showAmbientVideo?: boolean;
  className?: string;
}) {
  const { isMotionPaused } = useMotionPreferences();
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [hasWebGLError, setHasWebGLError] = useState(false);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  useEffect(() => {
    if (!videoEl) return;
    videoEl.playbackRate = 0.65;
    if (isMotionPaused || !showAmbientVideo) {
      if (!videoEl.paused) videoEl.pause();
    } else {
      videoEl.play().catch(() => {
        // Ignore browser autoplay gating
      });
    }
  }, [videoEl, isMotionPaused, showAmbientVideo, ambientVideoSrc]);

  const useStaticFallback = isMotionPaused || !webglAvailable || hasWebGLError;

  const fallback = (
    <StaticPhotoBackdrop src={imageSrc} alt={imageAlt} isMotionPaused={isMotionPaused} />
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#1D2134] ${className}`}
    >
      {/* Full-bleed WebGL liquid morph & depth photo stage */}
      <div className="absolute inset-0 scale-[1.03]">
        {useStaticFallback ? (
          fallback
        ) : (
          <WebGLErrorBoundary fallback={fallback} onError={() => setHasWebGLError(true)}>
            <Suspense fallback={fallback}>
              <LiquidMorphBackdropWebGL
                src={imageSrc}
                onContextLost={() => setHasWebGLError(true)}
              />
            </Suspense>
          </WebGLErrorBoundary>
        )}
      </div>

      {/* Optional slow-motion ambient video background layer */}
      {ambientVideoSrc && (
        <video
          ref={setVideoEl}
          src={ambientVideoSrc}
          muted
          loop
          playsInline
          preload="metadata"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            showAmbientVideo && !isMotionPaused ? 'opacity-70' : 'opacity-0'
          }`}
        />
      )}

      {/* Atmospheric blur & dark-indigo sanctuary scrims for editorial readability */}
      <div className="absolute inset-0 bg-[#1B1F32]/55 backdrop-blur-[2px]" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 72% 45%, rgba(27, 31, 50, 0.22) 0%, rgba(27, 31, 50, 0.72) 58%, rgba(22, 25, 41, 0.92) 100%)',
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#191C2E] to-transparent" />
    </div>
  );
}
