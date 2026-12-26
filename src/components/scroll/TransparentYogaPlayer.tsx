import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionPreferences } from '../../context/MotionContext';
import type {
  ActiveAsanaState,
  AsanaLoadProgress,
  TransparentYogaPlayerProps,
} from '../../types/asanaLibrary';
import {
  computeAsanaScrollVh,
  mapMorphProgressToStepFrame,
  mapProgressToFrameIndex,
  resolveActiveStep,
  resolveAsanaTargetProgress,
  resolveKeyframeMorphState,
  resolveTransitionMode,
} from './asanaMath';
import { ScrollFrameSequence } from './ScrollFrameSequence';
import { useScrollEngine } from './ScrollProvider';
import { clamp } from './sequenceMath';
import { VideoScrubStage } from './VideoScrubStage';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Reusable per-asana transparent scroll player.
 * - Supports side-by-side layout via `triggerRef` (parent `AsanaSection` outer runway),
 *   controlled `progress`, or standalone sticky runway mode.
 * - Lazy-activates per asana via `IntersectionObserver` (`eager={true}` for hero/first pose).
 * - Synchronizes frame-accurate bidirectional step state (`onStateChange` & render prop).
 */
export function TransparentYogaPlayer({
  asana,
  progress: controlledProgress,
  triggerRef,
  scrollVhPerUnit = 180,
  scrub,
  eager = false,
  lazyRootMargin = '100% 0px',
  preloadAhead,
  preloadBehind,
  maxDpr = 2,
  objectFit,
  focalPoint,
  mobileBreakpointPx = 768,
  reducedMotion,
  transitionMode,
  className = '',
  stageClassName = '',
  onStateChange,
  onLoadProgress,
  onReady,
  onError,
  children,
}: TransparentYogaPlayerProps) {
  const { isMotionPaused } = useMotionPreferences();
  const { registerAsanaResolver } = useScrollEngine();

  // `MotionContext` already seeds `isMotionPaused` from `prefersReducedMotion` until explicitly resumed.
  const isReducedMotion =
    typeof reducedMotion === 'boolean' ? reducedMotion : isMotionPaused;

  const isControlled = typeof controlledProgress === 'number';
  const isStandalone = !isControlled && !triggerRef;

  const ownOuterRef = useRef<HTMLDivElement | null>(null);
  const effectiveTriggerRef = triggerRef ?? ownOuterRef;
  const observationTargetRef = useRef<HTMLDivElement | null>(null);

  const [isInViewport, setIsInViewport] = useState<boolean>(
    () => eager || typeof IntersectionObserver === 'undefined'
  );
  const [videoFailed, setVideoFailed] = useState(false);

  const frameCount = Math.max(0, asana.media.frameCount);
  const resolvedMode = resolveTransitionMode(asana, transitionMode);
  const isVideoFallback =
    !isReducedMotion &&
    frameCount === 0 &&
    Boolean(asana.media.videoSrc) &&
    !videoFailed;
  const isPosterFallback = frameCount === 0 && !isVideoFallback;

  const progressRef = useRef(clamp(controlledProgress ?? 0, 0, 1));
  const directionRef = useRef<1 | -1 | 0>(0);
  const renderedFrameRef = useRef(0);
  const stateEmitKeyRef = useRef('');
  // Refs keep `emitState` and `buildState` stable so GSAP ScrollTrigger NEVER tears down on viewport entry!
  const isInViewportRef = useRef(isInViewport);
  const isVideoFallbackRef = useRef(isVideoFallback);
  const isPosterFallbackRef = useRef(isPosterFallback);
  isInViewportRef.current = isInViewport;
  isVideoFallbackRef.current = isVideoFallback;
  isPosterFallbackRef.current = isPosterFallback;

  const onStateChangeRef = useRef(onStateChange);
  const onLoadProgressRef = useRef(onLoadProgress);
  const onReadyRef = useRef(onReady);
  const onErrorRef = useRef(onError);
  onStateChangeRef.current = onStateChange;
  onLoadProgressRef.current = onLoadProgress;
  onReadyRef.current = onReady;
  onErrorRef.current = onError;

  const buildState = useCallback(
    (nextProgress: number, renderedOverride?: number): ActiveAsanaState => {
      const p = clamp(nextProgress, 0, 1);
      let frameIdx: number;
      let transitionPhase: 'hold' | 'transition' = 'hold';
      let morphStepProgress: number | null = null;

      if (resolvedMode === 'crossfade-morph' && frameCount > 0) {
        const morph = resolveKeyframeMorphState(p, frameCount, isReducedMotion);
        transitionPhase = morph.phase;
        frameIdx =
          isReducedMotion
            ? morph.fromFrameIndex
            : mapMorphProgressToStepFrame(p, frameCount);
        const intervals = Math.max(1, frameCount - 1);
        const scaled = p * intervals;
        morphStepProgress =
          p >= 1 - 1e-4 ? 1 : clamp(scaled - Math.floor(Math.min(intervals - 1, scaled)), 0, 1);
      } else {
        frameIdx = mapProgressToFrameIndex(p, frameCount);
      }

      const resolvedStep = resolveActiveStep(asana.steps, frameIdx, p);
      return {
        asana,
        progress: p,
        direction: directionRef.current,
        scrollDirection: directionRef.current,
        frameIndex: frameIdx,
        renderedFrameIndex: renderedOverride ?? renderedFrameRef.current,
        activeStep: resolvedStep.step,
        activeStepIndex: resolvedStep.stepIndex,
        stepProgress: morphStepProgress ?? resolvedStep.stepProgress,
        transitionPhase,
        isInViewport: isInViewportRef.current,
        isReducedMotion,
        isVideoFallback: isVideoFallbackRef.current,
        isPosterFallback: isPosterFallbackRef.current,
      };
    },
    [asana, frameCount, resolvedMode, isReducedMotion]
  );

  const [state, setState] = useState<ActiveAsanaState>(() =>
    buildState(controlledProgress ?? 0, 0)
  );
  const [loadState, setLoadState] = useState<AsanaLoadProgress>({
    asanaId: asana.id,
    posterReady: false,
    loadedCount: 0,
    totalFrames: frameCount,
    progress: frameCount === 0 ? 1 : 0,
    cachedCount: 0,
    cacheLimit: 0,
    isMobile: false,
    isActiveWindow: eager,
    errorCount: 0,
  });

  const emitState = useCallback(
    (nextProgress: number, renderedOverride?: number) => {
      const next = buildState(nextProgress, renderedOverride);
      onStateChangeRef.current?.(next);

      const uiKey = `${next.asana.id}|${next.frameIndex}|${next.renderedFrameIndex}|${
        next.activeStepIndex
      }|${Math.round(next.progress * 500)}|${next.transitionPhase}|${next.direction}|${
        next.isInViewport ? 1 : 0
      }|${next.isReducedMotion ? 1 : 0}|${next.isVideoFallback ? 1 : 0}`;

      if (uiKey !== stateEmitKeyRef.current) {
        stateEmitKeyRef.current = uiKey;
        setState(next);
      }
    },
    [buildState]
  );

  // Keep `state.isInViewport` synced without recreating ScrollTrigger when IO fires.
  useEffect(() => {
    setState((prev) =>
      prev.isInViewport === isInViewport &&
      prev.isVideoFallback === isVideoFallback &&
      prev.isPosterFallback === isPosterFallback
        ? prev
        : { ...prev, isInViewport, isVideoFallback, isPosterFallback }
    );
  }, [isInViewport, isVideoFallback, isPosterFallback]);

  // Lazy proximity observation so only nearby asanas ever fetch frames.
  useEffect(() => {
    if (eager) {
      setIsInViewport(true);
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      setIsInViewport(true);
      return;
    }
    const target = effectiveTriggerRef.current ?? observationTargetRef.current;
    if (!target) return;

    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        setIsInViewport(hit);
      },
      { rootMargin: lazyRootMargin }
    );
    io.observe(target);
    return () => io.disconnect();
  }, [eager, effectiveTriggerRef, lazyRootMargin]);

  // Register exact step/frame scroll coordinate resolver with ScrollProvider.
  useEffect(() => {
    return registerAsanaResolver(asana.id, (options) => {
      const el = effectiveTriggerRef.current;
      if (!el || typeof window === 'undefined') return null;
      const targetProgress = resolveAsanaTargetProgress(asana, options);
      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const scrollDistance = Math.max(0, el.offsetHeight - window.innerHeight);
      return top + scrollDistance * targetProgress;
    });
  }, [registerAsanaResolver, asana, effectiveTriggerRef]);

  // Controlled progress mode.
  useEffect(() => {
    if (!isControlled) return;
    const next = clamp(controlledProgress ?? 0, 0, 1);
    const prev = progressRef.current;
    if (next > prev + 1e-5) {
      directionRef.current = 1;
    } else if (next < prev - 1e-5) {
      directionRef.current = -1;
    }
    progressRef.current = next;
    emitState(next);
  }, [isControlled, controlledProgress, emitState]);

  // ScrollTrigger mode (either shared `triggerRef` or standalone runway).
  // Dependencies are strictly structural — NEVER tears down mid-scroll on IO visibility flips!
  useEffect(() => {
    if (isControlled || typeof window === 'undefined') return;
    const triggerEl = effectiveTriggerRef.current;
    if (!triggerEl) return;

    const effectiveScrub = scrub ?? asana.scroll.scrub ?? true;

    const applyProgress = (nextProgress: number, rawDir: number) => {
      const clamped = clamp(nextProgress, 0, 1);
      const prev = progressRef.current;
      if (rawDir > 0 || clamped > prev + 1e-5) {
        directionRef.current = 1;
      } else if (rawDir < 0 || clamped < prev - 1e-5) {
        directionRef.current = -1;
      }
      progressRef.current = clamped;
      emitState(clamped);
    };

    const checkProximity = () => {
      if (isInViewportRef.current) return;
      const rect = triggerEl.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (rect.bottom >= -vh && rect.top <= vh * 2) {
        isInViewportRef.current = true;
        setIsInViewport(true);
      }
    };

    const ctx = gsap.context(() => {
      if (typeof effectiveScrub === 'number' && effectiveScrub > 0 && !isReducedMotion) {
        const proxy = { value: 0 };
        gsap.to(proxy, {
          value: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: triggerEl,
            start: 'top top',
            end: 'bottom bottom',
            scrub: effectiveScrub,
            onToggle: (self) => {
              if (self.isActive && !isInViewportRef.current) {
                isInViewportRef.current = true;
                setIsInViewport(true);
              }
            },
            onRefresh: (self) => {
              if (self.isActive) checkProximity();
              applyProgress(self.progress, self.direction);
            },
          },
          onUpdate: () => {
            checkProximity();
            const delta = proxy.value - progressRef.current;
            applyProgress(proxy.value, delta >= 0 ? 1 : -1);
          },
        });
      } else {
        ScrollTrigger.create({
          trigger: triggerEl,
          start: 'top top',
          end: 'bottom bottom',
          onToggle: (self) => {
            if (self.isActive && !isInViewportRef.current) {
              isInViewportRef.current = true;
              setIsInViewport(true);
            }
          },
          onUpdate: (self) => {
            if (self.isActive && !isInViewportRef.current) {
              isInViewportRef.current = true;
              setIsInViewport(true);
            } else {
              checkProximity();
            }
            applyProgress(self.progress, self.direction);
          },
          onRefresh: (self) => {
            if (self.isActive && !isInViewportRef.current) {
              isInViewportRef.current = true;
              setIsInViewport(true);
            }
            applyProgress(self.progress, self.direction);
          },
        });
      }
    }, triggerEl);

    // Hydrate exact starting progress immediately so reloading mid-page paints the right pose.
    const st = ScrollTrigger.getAll().find((t) => t.trigger === triggerEl);
    if (st) {
      applyProgress(st.progress, st.direction);
    }

    return () => {
      ctx.revert();
    };
  }, [isControlled, effectiveTriggerRef, scrub, asana.scroll.scrub, isReducedMotion, emitState]);

  const handleFrameRendered = useCallback(
    (renderedFrameIndex: number) => {
      renderedFrameRef.current = renderedFrameIndex;
      emitState(progressRef.current, renderedFrameIndex);
    },
    [emitState]
  );

  const handleLoadProgress = useCallback((load: AsanaLoadProgress) => {
    setLoadState(load);
    onLoadProgressRef.current?.(load);
  }, []);

  const handleVideoError = useCallback(
    (error: Error) => {
      setVideoFailed(true);
      onErrorRef.current?.(error, { asanaId: asana.id });
    },
    [asana.id]
  );

  const travelVh = useMemo(
    () => computeAsanaScrollVh(asana, scrollVhPerUnit),
    [asana, scrollVhPerUnit]
  );

  const playerInner = (
    <div
      ref={observationTargetRef}
      className={`relative w-full h-full bg-transparent ${stageClassName}`}
    >
      {isVideoFallback && asana.media.videoSrc ? (
        <VideoScrubStage
          src={asana.media.videoSrc}
          mobileSrc={asana.media.mobileVideoSrc}
          poster={asana.media.poster}
          alt={`${asana.sanskritName} (${asana.englishName})`}
          progress={state.progress}
          objectFit={objectFit ?? asana.media.objectFit ?? 'contain'}
          focalPoint={focalPoint ?? asana.media.focalPoint ?? { x: 0.5, y: 0.45 }}
          mobileBreakpointPx={mobileBreakpointPx}
          active={isInViewport || eager}
          onReady={onReady}
          onError={handleVideoError}
        />
      ) : (
        <ScrollFrameSequence
          asana={asana}
          frameIndex={state.frameIndex}
          progress={state.progress}
          transitionMode={resolvedMode}
          direction={state.direction}
          active={isInViewport}
          eager={eager}
          preloadAhead={preloadAhead}
          preloadBehind={preloadBehind}
          maxDpr={maxDpr}
          objectFit={objectFit}
          focalPoint={focalPoint}
          mobileBreakpointPx={mobileBreakpointPx}
          reducedMotion={isReducedMotion}
          onFrameRendered={handleFrameRendered}
          onReady={onReady}
          onLoadProgress={handleLoadProgress}
          onError={onError}
        />
      )}

      {children && (
        <div className="relative z-10 w-full h-full pointer-events-none">
          {typeof children === 'function' ? children(state, loadState) : children}
        </div>
      )}
    </div>
  );

  if (!isStandalone) {
    return <div className={`relative w-full h-full bg-transparent ${className}`}>{playerInner}</div>;
  }

  return (
    <div
      ref={ownOuterRef}
      id={`asana-${asana.id}`}
      className={`relative w-full bg-transparent ${className}`}
      style={{
        height: `calc(${travelVh}vh + 100svh)`,
        minHeight: '100svh',
      }}
    >
      <div className="sticky top-0 left-0 w-full h-[100svh] overflow-hidden bg-transparent">
        {playerInner}
      </div>
    </div>
  );
}
