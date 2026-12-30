import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play } from 'lucide-react';
import {
  TransparentYogaPlayer,
  computeAsanaScrollVh,
  formatAsanaFrameUrl,
} from '../scroll';
import type {
  ActiveAsanaState,
  AsanaEntry,
  AsanaInstructionStep,
} from '../../types/asanaLibrary';
import { AsanaInstructionPanel } from './AsanaInstructionPanel';
import { AsanaStepIndicator } from './AsanaStepIndicator';

export interface AsanaSectionProps {
  asana: AsanaEntry;
  categoryLabel?: string;
  asanaIndex: number;
  totalAsanas: number;
  isFirst: boolean;
  isMotionPaused: boolean;
  prefersReducedMotion: boolean;
  onBecomeActive?: (index: number) => void;
  onHeroPosterReady?: () => void;
}

const STEP_DURATION_MS = 1400;

function resolvePeakStepIndex(asana: AsanaEntry): number {
  const holdIdx = asana.steps.findIndex((step) => step.phase === 'hold');
  if (holdIdx >= 0) return holdIdx;
  return Math.max(0, Math.floor((asana.steps.length - 1) / 2));
}

/**
 * Two-column pose guidance section (photo beside text, step list, Benefits & precautions).
 * - Preserves the existing sparse 4-step animation style (`1400ms` auto-loop with `0.42s`
 *   sync crossfade + gentle `2.8s` breathing wrapper) when motion is active.
 * - Adds click-to-select-step and keyboard arrow-key navigation (pausing auto-advance
 *   on manual selection so the selected photo and text stay locked together).
 * - Respects Pause / `prefers-reduced-motion` while still allowing manual step inspection.
 * - Dense scroll-scrubbed poses (`frameCount > 12`) keep the existing TransparentYogaPlayer runway.
 */
export function AsanaSection({
  asana,
  categoryLabel,
  asanaIndex,
  isFirst,
  isMotionPaused,
  onBecomeActive,
  onHeroPosterReady,
}: AsanaSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  const isReduced = isMotionPaused;
  const peakStepIndex = resolvePeakStepIndex(asana);
  const totalSteps = Math.max(1, asana.steps.length);
  const isSparse = asana.media.frameCount <= 12;

  const [activeStepIndex, setActiveStepIndex] = useState(() =>
    isReduced ? peakStepIndex : 0
  );
  const [scrollDirection, setScrollDirection] = useState<1 | -1 | 0>(1);
  const [isInView, setIsInView] = useState(isFirst);
  const [isStepLocked, setIsStepLocked] = useState(false);

  const loopClockRef = useRef<number | null>(null);
  const loopElapsedRef = useRef(0);
  const wasReducedRef = useRef(isReduced);

  const isVideoMode =
    !isReduced && !isStepLocked && isInView && isSparse && asana.steps.length > 1;

  // When toggling Pause / reduced-motion, move to peak hold frame only on transition into paused mode
  // (so manual step selection while already paused stays locked on the user's chosen step).
  useEffect(() => {
    if (isReduced && !wasReducedRef.current) {
      setActiveStepIndex(peakStepIndex);
      setIsStepLocked(false);
    }
    wasReducedRef.current = isReduced;
  }, [isReduced, peakStepIndex]);

  const defaultVhPerUnit = isSparse ? 150 : 175;
  const travelVh = isReduced || isSparse ? 0 : computeAsanaScrollVh(asana, defaultVhPerUnit);
  const activeStep = asana.steps[activeStepIndex] ?? asana.steps[0] ?? null;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting);
          if (entry.isIntersecting && onBecomeActive) {
            onBecomeActive(asanaIndex);
          }
        }
      },
      { rootMargin: '-12% 0px -12% 0px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [asanaIndex, onBecomeActive]);

  // Existing 4-step looping sequence synced directly with the active step indicator & text.
  useEffect(() => {
    if (!isVideoMode) {
      loopClockRef.current = null;
      return;
    }

    const totalDuration = totalSteps * STEP_DURATION_MS;
    let rafId = 0;

    const tick = (now: number) => {
      if (loopClockRef.current === null) {
        loopClockRef.current = now - loopElapsedRef.current;
      }
      const elapsed = (now - loopClockRef.current) % totalDuration;
      loopElapsedRef.current = elapsed;

      const stepFloat = elapsed / STEP_DURATION_MS;
      const nextStepIdx = Math.min(totalSteps - 1, Math.floor(stepFloat));

      setActiveStepIndex((prev) => (prev === nextStepIdx ? prev : nextStepIdx));
      setScrollDirection(1);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      loopClockRef.current = null;
    };
  }, [isVideoMode, totalSteps]);

  const handleStateChange = useCallback(
    (state: ActiveAsanaState) => {
      if (state.isInViewport && state.progress > 0.02 && state.progress < 0.98) {
        onBecomeActive?.(asanaIndex);
      }
      if (isReduced || isStepLocked) return;

      if (state.scrollDirection !== 0) {
        setScrollDirection((prev) =>
          prev === state.scrollDirection ? prev : state.scrollDirection
        );
      }

      const nextIdx = Math.max(0, state.activeStepIndex);
      setActiveStepIndex((prev) => (prev === nextIdx ? prev : nextIdx));
      loopElapsedRef.current = nextIdx * STEP_DURATION_MS;
      loopClockRef.current = null;
    },
    [asanaIndex, isReduced, isStepLocked, onBecomeActive]
  );

  const handleSelectStep = useCallback(
    (_step: AsanaInstructionStep, index: number) => {
      setIsStepLocked(true);
      setActiveStepIndex(index);
      loopElapsedRef.current = index * STEP_DURATION_MS;
      loopClockRef.current = null;
    },
    []
  );

  const handleResumeCycle = useCallback(() => {
    setIsStepLocked(false);
    loopElapsedRef.current = activeStepIndex * STEP_DURATION_MS;
    loopClockRef.current = null;
  }, [activeStepIndex]);

  // Preload sparse frame URLs so transitions are crisp with zero blink or layout jump.
  const sparseFrameUrls = useMemo(() => {
    if (!isSparse || asana.media.frameCount <= 0) return [];
    const urls: string[] = [];
    for (let i = 0; i < asana.media.frameCount; i += 1) {
      urls.push(formatAsanaFrameUrl(asana, i, false));
    }
    return urls;
  }, [asana, isSparse]);

  useEffect(() => {
    if (typeof Image === 'undefined' || sparseFrameUrls.length === 0) return;
    for (const url of sparseFrameUrls) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    }
  }, [sparseFrameUrls]);

  const safeStepIdx = Math.min(Math.max(0, activeStepIndex), Math.max(0, sparseFrameUrls.length - 1));
  const activeFrameUrl =
    sparseFrameUrls.length > 0 ? sparseFrameUrls[safeStepIdx] : asana.media.poster;

  const stepIndicator =
    asana.steps.length > 1 ? (
      <div className="space-y-2">
        <AsanaStepIndicator
          steps={asana.steps}
          activeStepIndex={activeStepIndex}
          isMotionPaused={isReduced}
          onSelectStep={handleSelectStep}
        />
        {!isReduced && isStepLocked && isSparse && (
          <button
            type="button"
            onClick={handleResumeCycle}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-samatva-burgundy underline decoration-samatva-gold underline-offset-4 transition-colors hover:text-samatva-burgundy-deep"
          >
            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
            <span>Resume step sequence</span>
          </button>
        )}
      </div>
    ) : undefined;

  // Sparse 4-step poses: calm two-column editorial flow with fixed aspect/height stage
  // so photos never jump, text is never clipped at 360px, and the existing pose animation stays intact.
  if (isSparse) {
    return (
      <section
        ref={sectionRef}
        id={`asana-${asana.id}`}
        data-testid={`asana-section-${asana.id}`}
        aria-label={`${asana.sanskritName} — ${asana.englishName}`}
        className="relative w-full scroll-mt-20 border-t border-samatva-linen bg-samatva-bg"
      >
        <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-start gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:items-center lg:gap-12 lg:px-12 lg:py-24 lg:pr-20 xl:gap-16 xl:px-16 xl:pr-24">
          {/* Real transparent cutout pose stage — fixed container dimensions prevent layout jump */}
          <div className="relative flex w-full items-center justify-center">
            <div
              className="relative h-[340px] w-full max-w-[540px] sm:h-[440px] lg:h-[560px]"
            >
              {!isReduced && !isStepLocked && sparseFrameUrls.length > 1 ? (
                <motion.div
                  className="relative flex h-full w-full items-center justify-center overflow-hidden"
                  animate={
                    isInView
                      ? {
                          y: [0, -5, 0],
                          scale: [1, 1.016, 1],
                        }
                      : { y: 0, scale: 1 }
                  }
                  transition={{
                    duration: 2.8,
                    repeat: isInView ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                >
                  <AnimatePresence mode="sync" initial={false}>
                    <motion.img
                      key={`${asana.id}-${safeStepIdx}`}
                      src={activeFrameUrl}
                      alt={`${asana.sanskritName} — ${activeStep?.title ?? asana.englishName}`}
                      initial={{ opacity: 0, scale: 0.992, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 1.008, y: -4 }}
                      transition={{ duration: 0.42, ease: [0.33, 1, 0.68, 1] }}
                      draggable={false}
                      onLoad={isFirst ? onHeroPosterReady : undefined}
                      className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
                    />
                  </AnimatePresence>
                </motion.div>
              ) : (
                <img
                  src={activeFrameUrl}
                  alt={`${asana.sanskritName} — ${activeStep?.title ?? asana.englishName}`}
                  draggable={false}
                  onLoad={isFirst ? onHeroPosterReady : undefined}
                  className="pointer-events-none h-full w-full select-none object-contain"
                />
              )}
            </div>
          </div>

          {/* Text column: pose heading, interactive step list, active guidance, Benefits & precautions */}
          <div className="w-full max-w-[32rem] justify-self-center lg:justify-self-start">
            <AsanaInstructionPanel
              asana={asana}
              categoryLabel={categoryLabel}
              activeStep={activeStep}
              activeStepIndex={activeStepIndex}
              totalSteps={asana.steps.length}
              scrollDirection={scrollDirection}
              isMotionPaused={isReduced}
              stepIndicatorSlot={stepIndicator}
            />
          </div>
        </div>
      </section>
    );
  }

  // Dense sequence (>12 frames): preserve existing sticky scroll-scrub runway.
  return (
    <section
      ref={sectionRef}
      id={`asana-${asana.id}`}
      data-testid={`asana-section-${asana.id}`}
      aria-label={`${asana.sanskritName} — ${asana.englishName}`}
      className="relative w-full border-t border-samatva-linen bg-samatva-bg"
      style={
        travelVh > 0
          ? { height: `calc(${travelVh}vh + 100svh)` }
          : { minHeight: '100svh' }
      }
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col overflow-hidden bg-samatva-bg">
        <div className="mx-auto flex h-full w-full max-w-[1440px] flex-col pt-16 lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-10 lg:px-12 lg:pb-8 lg:pr-20 lg:pt-20 xl:gap-14 xl:px-16 xl:pr-24">
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pt-2 lg:h-[80svh] lg:flex-none lg:px-0 lg:pt-0">
            <TransparentYogaPlayer
              asana={asana}
              triggerRef={sectionRef}
              eager={isFirst}
              lazyRootMargin="90% 0px"
              scrub={0.1}
              objectFit="contain"
              reducedMotion={isReduced}
              onStateChange={handleStateChange}
              onReady={isFirst ? onHeroPosterReady : undefined}
              className="h-full w-full"
              stageClassName="h-full w-full"
            />
          </div>

          <div className="relative z-20 flex shrink-0 flex-col border-t border-samatva-linen bg-samatva-bg px-5 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 lg:max-w-[30rem] lg:border-t-0 lg:p-0">
            <AsanaInstructionPanel
              asana={asana}
              categoryLabel={categoryLabel}
              activeStep={activeStep}
              activeStepIndex={activeStepIndex}
              totalSteps={asana.steps.length}
              scrollDirection={scrollDirection}
              isMotionPaused={isReduced}
              stepIndicatorSlot={stepIndicator}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
