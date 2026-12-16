import { Suspense, lazy, useEffect, useState } from 'react';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { WebGLErrorBoundary, detectWebGLSupport } from './webglUtils';

const HeroSculptureWebGL = lazy(() => import('./HeroSculptureWebGL'));

function HeroPhotoCalmFallback({
  src,
  alt,
  className,
  decorative = false,
}: {
  src: string;
  alt: string;
  className?: string;
  decorative?: boolean;
}) {
  return (
    <div
      role={decorative ? undefined : 'region'}
      aria-label={decorative ? undefined : 'Calm 3D hero photo study'}
      aria-hidden={decorative ? true : undefined}
      className={`relative flex items-center justify-center aspect-[4/5] w-full p-4 ${className ?? ''}`}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[1.35rem] border border-terracotta/40 bg-ivory shadow-soft">
        <img
          src={src}
          alt={decorative ? '' : alt}
          className="h-full w-full object-cover transition-opacity duration-500"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[1.35rem] ring-1 ring-inset ring-white/40"
        />
      </div>
    </div>
  );
}

export function HeroSculptureCanvas({
  photoSrc = MEDIA_ASSETS.hero.src,
  photoAlt = MEDIA_ASSETS.hero.alt,
  className,
  onModeChange,
}: {
  photoSrc?: string;
  photoAlt?: string;
  className?: string;
  onModeChange?: (isFallback: boolean) => void;
}) {
  const { isMotionPaused } = useMotionPreferences();
  const [webglAvailable, setWebglAvailable] = useState(false);
  const [hasWebGLError, setHasWebGLError] = useState(false);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
  }, []);

  const isFallback = isMotionPaused || !webglAvailable || hasWebGLError;

  useEffect(() => {
    onModeChange?.(isFallback);
  }, [isFallback, onModeChange]);

  const fallback = (
    <HeroPhotoCalmFallback src={photoSrc} alt={photoAlt} className={className} />
  );

  if (isFallback) {
    return fallback;
  }

  return (
    <WebGLErrorBoundary fallback={fallback} onError={() => setHasWebGLError(true)}>
      <div
        role="region"
        aria-label="Interactive 3D Natarajasana photo stage"
        className={`relative aspect-[4/5] w-full overflow-hidden ${className ?? ''}`}
      >
        <Suspense
          fallback={
            <HeroPhotoCalmFallback
              src={photoSrc}
              alt={photoAlt}
              className={className}
              decorative
            />
          }
        >
          <HeroSculptureWebGL
            photoSrc={photoSrc}
            onContextLost={() => setHasWebGLError(true)}
          />
        </Suspense>
      </div>
    </WebGLErrorBoundary>
  );
}
