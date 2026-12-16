import { Suspense, lazy, useEffect, useState } from 'react';
import { useMotionPreferences } from '../../context/MotionContext';
import { TiltCard3D } from './TiltCard3D';
import { WebGLErrorBoundary, detectWebGLSupport } from './webglUtils';

const PortraitFrameWebGL = lazy(() => import('./PortraitFrameWebGL'));

export interface PortraitFrame3DProps {
  src: string;
  alt: string;
  caption?: string;
  maxWidthClass?: string;
}

function PortraitCalmFallback({
  src,
  alt,
  isMotionPaused,
  decorative = false,
}: {
  src: string;
  alt: string;
  isMotionPaused: boolean;
  decorative?: boolean;
}) {
  const depth = (zPx: number) => (isMotionPaused ? 'none' : `translateZ(${zPx}px)`);

  return (
    <TiltCard3D ambientFloat={!isMotionPaused} className="relative rounded-full">
      <div className="relative preserve-3d">
        {/* Soft terracotta & sage radial glow recessed behind portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 32% 28%, rgba(196, 119, 91, 0.28), rgba(169, 180, 160, 0.22) 55%, rgba(245, 240, 231, 0) 78%)',
            transform: depth(-18),
          }}
        />

        {/* Outer indigo-deep orbital halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 rounded-full border border-indigo-deep/20"
          style={{ transform: depth(10) }}
        />

        {/* Primary circular bezel */}
        <div
          className="relative rounded-full p-2.5 bg-ivory/85 border border-sage-soft/50 shadow-soft preserve-3d"
          style={{ transform: depth(18) }}
        >
          <img
            src={src}
            alt={decorative ? '' : alt}
            className="w-full aspect-square object-cover object-top rounded-full ring-1 ring-indigo-deep/10"
          />

          {/* Subtle top ivory sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-full bg-gradient-to-tr from-transparent via-transparent to-ivory/25"
          />
        </div>

        {/* Floating dashed terracotta ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-terracotta/60"
          style={{ transform: depth(28) }}
        />
      </div>
    </TiltCard3D>
  );
}

/**
 * Framed circular portrait with interactive WebGL 3D medallion motion when available,
 * falling back cleanly to a layered CSS 3D frame (or flat portrait when motion is paused).
 */
export function PortraitFrame3D({
  src,
  alt,
  caption,
  maxWidthClass = 'max-w-sm',
}: PortraitFrame3DProps) {
  const { isMotionPaused } = useMotionPreferences();
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [hasWebGLError, setHasWebGLError] = useState(false);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const showFallback = isMotionPaused || !webglAvailable || hasWebGLError;
  const fallback = (
    <PortraitCalmFallback src={src} alt={alt} isMotionPaused={isMotionPaused} />
  );

  return (
    <div className={`mx-auto ${maxWidthClass}`}>
      {showFallback ? (
        fallback
      ) : (
        <WebGLErrorBoundary fallback={fallback} onError={() => setHasWebGLError(true)}>
          <div
            role="region"
            aria-label={`Interactive 3D portrait: ${alt}`}
            className="relative aspect-square w-full"
          >
            <Suspense
              fallback={
                <PortraitCalmFallback
                  src={src}
                  alt={alt}
                  isMotionPaused={isMotionPaused}
                  decorative
                />
              }
            >
              <PortraitFrameWebGL src={src} onContextLost={() => setHasWebGLError(true)} />
            </Suspense>
          </div>
        </WebGLErrorBoundary>
      )}

      {caption && <p className="text-center text-xs text-ink/70 mt-4">{caption}</p>}
    </div>
  );
}
