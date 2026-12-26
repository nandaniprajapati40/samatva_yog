import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { FrameCache } from './frameCache';
import { isMobileViewport } from './sequenceMath';

export interface AsanaFrameCacheProviderProps {
  children: ReactNode;
  /** Max decoded GPU `ImageBitmap`s across the entire library (defaults: desktop 64, mobile 36). */
  maxCachedFrames?: number;
  /** Max compressed WebP `Blob` cache size in bytes (defaults: desktop 160 MB, mobile 80 MB). */
  maxBlobCacheBytes?: number;
  /** Concurrent frame fetches across active players (defaults: desktop 6, mobile 4). */
  concurrency?: number;
  mobileBreakpointPx?: number;
}

interface SharedCacheContextValue {
  cache: FrameCache | null;
  isMobile: boolean;
}

const AsanaFrameCacheContext = createContext<SharedCacheContextValue | null>(null);

/**
 * Provides ONE global memory-bounded GPU + compressed Blob LRU cache shared by
 * all `ScrollFrameSequence` / `TransparentYogaPlayer` instances across an unlimited library.
 */
export function AsanaFrameCacheProvider({
  children,
  maxCachedFrames,
  maxBlobCacheBytes,
  concurrency,
  mobileBreakpointPx = 768,
}: AsanaFrameCacheProviderProps) {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isMobileViewport(window.innerWidth, mobileBreakpointPx)
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      const next = isMobileViewport(window.innerWidth, mobileBreakpointPx);
      setIsMobile((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, [mobileBreakpointPx]);

  const effectiveMaxFrames = maxCachedFrames ?? (isMobile ? 36 : 64);
  const effectiveMaxBlobBytes =
    maxBlobCacheBytes ?? (isMobile ? 80 * 1024 * 1024 : 160 * 1024 * 1024);
  const effectiveConcurrency = concurrency ?? (isMobile ? 4 : 6);

  const cacheRef = useRef<FrameCache | null>(null);
  const [cache, setCache] = useState<FrameCache | null>(null);

  useEffect(() => {
    const nextCache = new FrameCache({
      chapters: [],
      isMobile,
      maxCachedFrames: effectiveMaxFrames,
      maxBlobCacheBytes: effectiveMaxBlobBytes,
      concurrency: effectiveConcurrency,
    });
    cacheRef.current = nextCache;
    setCache(nextCache);

    return () => {
      nextCache.destroy();
      if (cacheRef.current === nextCache) {
        cacheRef.current = null;
      }
    };
  }, [isMobile, effectiveMaxFrames, effectiveMaxBlobBytes, effectiveConcurrency]);

  const value = useMemo<SharedCacheContextValue>(
    () => ({ cache, isMobile }),
    [cache, isMobile]
  );

  return (
    <AsanaFrameCacheContext.Provider value={value}>
      {children}
    </AsanaFrameCacheContext.Provider>
  );
}

export function useSharedFrameCache(): SharedCacheContextValue | null {
  return useContext(AsanaFrameCacheContext);
}
