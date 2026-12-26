import { useEffect, useRef, useState } from 'react';
import type { VideoScrubStageProps } from '../../types/scrollMedia';
import { clamp, isMobileViewport } from './sequenceMath';

/**
 * Clean HTML5 `<video>` `currentTime` scrubber companion/fallback (Approach A).
 * - Never autoplays (`muted`, `playsInline`, `preload="auto"` only while active).
 * - Throttles seeks via `requestAnimationFrame` and guards on `loadedmetadata`.
 * - Displays `poster` seamlessly until video metadata is ready or if playback fails.
 */
export function VideoScrubStage({
  src,
  mobileSrc,
  poster,
  alt = 'Yoga pose sequence',
  progress,
  objectFit = 'contain',
  focalPoint = { x: 0.5, y: 0.5 },
  backgroundColor,
  opacity = 1,
  active = true,
  className = '',
  mobileBreakpointPx = 768,
  onReady,
  onError,
}: VideoScrubStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const targetProgressRef = useRef(clamp(progress, 0, 1));
  const lastSeekTimeRef = useRef(-1);
  const isReadyRef = useRef(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isMobileViewport(window.innerWidth, mobileBreakpointPx)
      : false
  );

  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleResize = () => {
      setIsMobile(isMobileViewport(window.innerWidth, mobileBreakpointPx));
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileBreakpointPx]);

  const effectiveSrc = isMobile && mobileSrc ? mobileSrc : src;

  useEffect(() => {
    isReadyRef.current = false;
    lastSeekTimeRef.current = -1;
    setIsReady(false);
    setHasError(false);

    const video = videoRef.current;
    if (!video || !effectiveSrc) return;

    const applySeek = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;
      const safeEnd = Math.max(0, duration - 1 / 60);
      const nextTime = clamp(targetProgressRef.current, 0, 1) * safeEnd;
      if (Math.abs(nextTime - lastSeekTimeRef.current) < 1 / 120) return;
      lastSeekTimeRef.current = nextTime;
      try {
        video.currentTime = nextTime;
      } catch {
        // Ignore seek while element transitions readyState.
      }
    };

    const handleLoadedMetadata = () => {
      isReadyRef.current = true;
      setIsReady(true);
      try {
        video.pause();
      } catch {
        // Ignore pause errors before user interaction.
      }
      applySeek();
      onReadyRef.current?.();
    };

    const handleError = () => {
      setHasError(true);
      onErrorRef.current?.(new Error(`Video scrub failed to load: ${effectiveSrc}`));
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('loadeddata', handleLoadedMetadata);
    video.addEventListener('error', handleError);

    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('loadeddata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [effectiveSrc]);

  useEffect(() => {
    targetProgressRef.current = clamp(progress, 0, 1);
    if (!active || !isReadyRef.current) return;

    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const video = videoRef.current;
      if (!video || video.readyState < 1) return;
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return;

      const safeEnd = Math.max(0, duration - 1 / 60);
      const targetTime = targetProgressRef.current * safeEnd;
      if (Math.abs(targetTime - lastSeekTimeRef.current) < 1 / 120) return;
      lastSeekTimeRef.current = targetTime;

      try {
        if (typeof (video as HTMLVideoElement & { fastSeek?: (t: number) => void }).fastSeek === 'function' && Math.abs(video.currentTime - targetTime) > 0.35) {
          // Only use standard currentTime for frame accuracy when scrubbing closely.
          video.currentTime = targetTime;
        } else {
          video.currentTime = targetTime;
        }
      } catch {
        // Guard against transient DOMException during rapid seeks.
      }
    });
  }, [progress, active]);

  const objectPosition = `${Math.round(clamp(focalPoint.x, 0, 1) * 100)}% ${Math.round(
    clamp(focalPoint.y, 0, 1) * 100
  )}%`;

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{
        backgroundColor: backgroundColor ?? 'transparent',
        opacity: clamp(opacity, 0, 1),
      }}
      aria-label={alt}
    >
      {poster && (!isReady || hasError) && (
        <img
          src={poster}
          alt={alt}
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
          style={{ objectFit, objectPosition }}
          decoding="async"
        />
      )}
      {!hasError && (
        <video
          ref={videoRef}
          src={effectiveSrc}
          poster={poster}
          muted
          playsInline
          preload={active ? 'auto' : 'metadata'}
          disableRemotePlayback
          tabIndex={-1}
          aria-hidden="true"
          className="w-full h-full pointer-events-none select-none"
          style={{
            objectFit,
            objectPosition,
            opacity: isReady ? 1 : 0,
            transition: 'opacity 180ms ease',
          }}
        />
      )}
    </div>
  );
}
