import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useMotionPreferences } from '../../context/MotionContext';
import type { ScrollToAsanaOptions } from '../../types/asanaLibrary';
import type {
  ScrollEngineContextValue,
  ScrollProviderProps,
  ScrollToOptions,
} from '../../types/scrollMedia';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

type ChapterResolver = (
  chapterId: string,
  progressWithinChapter?: number
) => number | null;

type AsanaResolver = (options?: ScrollToAsanaOptions) => number | null;

export interface ExtendedScrollEngineContextValue extends ScrollEngineContextValue {
  /** Scroll smoothly to an asana (or to a specific stepNumber/frameIndex inside it). */
  scrollToAsana: (asanaId: string, options?: ScrollToAsanaOptions) => void;
  /** Called internally by `TransparentYogaPlayer` / `AsanaSection` to expose scroll coordinates. */
  registerAsanaResolver: (asanaId: string, resolver: AsanaResolver) => () => void;
}

const ScrollEngineContext = createContext<ExtendedScrollEngineContextValue | null>(null);

/**
 * Provides optional Lenis smooth scroll synchronized frame-accurately with GSAP ScrollTrigger.
 * Automatically bypasses Lenis when `prefers-reduced-motion: reduce` or manual motion pause is active.
 */
export function ScrollProvider({
  children,
  enabled = true,
  lerp = 0.09,
  duration,
  wheelMultiplier = 1,
  touchMultiplier = 1.2,
  respectReducedMotion = true,
}: ScrollProviderProps) {
  const { isMotionPaused } = useMotionPreferences();
  // `MotionContext` already seeds `isMotionPaused` from `prefersReducedMotion` until explicitly resumed.
  const isReducedMotion = respectReducedMotion && isMotionPaused;
  const shouldUseLenis = enabled && !isReducedMotion && typeof window !== 'undefined';

  const lenisRef = useRef<Lenis | null>(null);
  const chapterResolverRef = useRef<ChapterResolver | null>(null);
  const asanaResolversRef = useRef<Map<string, AsanaResolver>>(new Map());
  const [isSmoothActive, setIsSmoothActive] = useState(false);

  useEffect(() => {
    if (!shouldUseLenis) {
      setIsSmoothActive(false);
      return;
    }

    let lenis: Lenis | null = null;
    try {
      lenis = new Lenis({
        lerp: typeof duration === 'number' ? undefined : lerp,
        duration,
        wheelMultiplier,
        touchMultiplier,
        smoothWheel: true,
        autoRaf: false,
        respectReducedMotion,
      });
    } catch {
      setIsSmoothActive(false);
      return;
    }

    lenisRef.current = lenis;
    setIsSmoothActive(true);

    const onLenisScroll = () => {
      ScrollTrigger.update();
    };

    // Yield immediately if an external native scroll (scrollbar drag, hash jump, scrollIntoView,
    // or window.scrollTo) moves the page while Lenis is mid-animation, so Lenis never pulls back.
    const onWindowScroll = () => {
      if (!lenis) return;
      if (lenis.isScrolling === 'smooth') {
        const expected = Math.round(lenis.animatedScroll);
        if (Math.abs(window.scrollY - expected) > 24) {
          lenis.reset();
          ScrollTrigger.update();
        }
      }
    };

    const onTick = (timeSeconds: number) => {
      lenis?.raf(timeSeconds * 1000);
    };

    lenis.on('scroll', onLenisScroll);
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      gsap.ticker.lagSmoothing(500, 33);
      window.removeEventListener('scroll', onWindowScroll);
      lenis?.off('scroll', onLenisScroll);
      lenis?.destroy();
      lenisRef.current = null;
      setIsSmoothActive(false);
    };
  }, [shouldUseLenis, lerp, duration, wheelMultiplier, touchMultiplier, respectReducedMotion]);

  const scrollTo = useCallback(
    (target: number | string | HTMLElement, options: ScrollToOptions = {}) => {
      if (typeof window === 'undefined') return;
      const offset = options.offset ?? 0;
      const immediate = Boolean(options.immediate) || isReducedMotion;
      const lenis = lenisRef.current;

      if (lenis && !immediate) {
        lenis.scrollTo(target, {
          offset,
          duration: options.duration ?? 0.55,
          immediate: false,
        });
        return;
      }

      if (lenis && immediate) {
        lenis.scrollTo(target, { offset, immediate: true });
        return;
      }

      let top = 0;
      if (typeof target === 'number') {
        top = target + offset;
      } else {
        const el =
          typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
        if (!el) return;
        top = el.getBoundingClientRect().top + window.scrollY + offset;
      }

      window.scrollTo({
        top: Math.max(0, top),
        behavior: immediate ? 'auto' : 'smooth',
      });
    },
    [isReducedMotion]
  );

  const registerChapterResolver = useCallback((resolver: ChapterResolver) => {
    chapterResolverRef.current = resolver;
    return () => {
      if (chapterResolverRef.current === resolver) {
        chapterResolverRef.current = null;
      }
    };
  }, []);

  const registerAsanaResolver = useCallback((asanaId: string, resolver: AsanaResolver) => {
    asanaResolversRef.current.set(asanaId, resolver);
    return () => {
      if (asanaResolversRef.current.get(asanaId) === resolver) {
        asanaResolversRef.current.delete(asanaId);
      }
    };
  }, []);

  const scrollToChapter = useCallback(
    (
      chapterId: string,
      options: { progressWithinChapter?: number; offset?: number; immediate?: boolean } = {}
    ) => {
      const targetY = chapterResolverRef.current?.(
        chapterId,
        options.progressWithinChapter ?? 0
      );
      if (typeof targetY === 'number') {
        scrollTo(targetY, { offset: options.offset ?? 0, immediate: options.immediate });
        return;
      }
      const asanaY = asanaResolversRef.current.get(chapterId)?.({
        progress: options.progressWithinChapter ?? 0,
      });
      if (typeof asanaY === 'number') {
        scrollTo(asanaY, { offset: options.offset ?? 0, immediate: options.immediate });
        return;
      }
      scrollTo(`#${chapterId}`, { offset: options.offset ?? 0, immediate: options.immediate });
    },
    [scrollTo]
  );

  const scrollToAsana = useCallback(
    (asanaId: string, options: ScrollToAsanaOptions = {}) => {
      const resolver = asanaResolversRef.current.get(asanaId);
      const targetY = resolver?.(options);
      if (typeof targetY === 'number') {
        scrollTo(targetY, { offset: options.offset ?? 0, immediate: options.immediate });
        return;
      }
      const anchor =
        document.getElementById(`asana-${asanaId}`) ?? document.getElementById(asanaId);
      if (anchor) {
        scrollTo(anchor, { offset: options.offset ?? 0, immediate: options.immediate });
        return;
      }
      scrollToChapter(asanaId, {
        progressWithinChapter: options.progress ?? 0,
        offset: options.offset,
        immediate: options.immediate,
      });
    },
    [scrollTo, scrollToChapter]
  );

  const refresh = useCallback(() => {
    if (typeof window === 'undefined') return;
    ScrollTrigger.refresh();
    lenisRef.current?.resize();
  }, []);

  const value = useMemo<ExtendedScrollEngineContextValue>(
    () => ({
      isSmoothActive,
      isReducedMotion,
      scrollTo,
      scrollToChapter,
      scrollToAsana,
      registerChapterResolver,
      registerAsanaResolver,
      refresh,
    }),
    [
      isSmoothActive,
      isReducedMotion,
      scrollTo,
      scrollToChapter,
      scrollToAsana,
      registerChapterResolver,
      registerAsanaResolver,
      refresh,
    ]
  );

  return (
    <ScrollEngineContext.Provider value={value}>{children}</ScrollEngineContext.Provider>
  );
}

/**
 * Access smooth-scroll status, chapter jumps, and per-asana step jump helpers.
 * Safe to call outside `ScrollProvider` (falls back to native scroll).
 */
export function useScrollEngine(): ExtendedScrollEngineContextValue {
  const ctx = useContext(ScrollEngineContext);
  if (ctx) return ctx;

  return {
    isSmoothActive: false,
    isReducedMotion: false,
    scrollTo: (target, options) => {
      if (typeof window === 'undefined') return;
      const offset = options?.offset ?? 0;
      const top =
        typeof target === 'number'
          ? target + offset
          : (() => {
              const el =
                typeof target === 'string'
                  ? document.querySelector<HTMLElement>(target)
                  : target;
              return el ? el.getBoundingClientRect().top + window.scrollY + offset : 0;
            })();
      window.scrollTo({
        top: Math.max(0, top),
        behavior: options?.immediate ? 'auto' : 'smooth',
      });
    },
    scrollToChapter: (chapterId, options) => {
      if (typeof window === 'undefined') return;
      const el = document.getElementById(chapterId);
      if (!el) return;
      window.scrollTo({
        top: Math.max(0, el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0)),
        behavior: options?.immediate ? 'auto' : 'smooth',
      });
    },
    scrollToAsana: (asanaId, options) => {
      if (typeof window === 'undefined') return;
      const el =
        document.getElementById(`asana-${asanaId}`) ?? document.getElementById(asanaId);
      if (!el) return;
      window.scrollTo({
        top: Math.max(0, el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0)),
        behavior: options?.immediate ? 'auto' : 'smooth',
      });
    },
    registerChapterResolver: () => () => {},
    registerAsanaResolver: () => () => {},
    refresh: () => {
      if (typeof window !== 'undefined') ScrollTrigger.refresh();
    },
  };
}
