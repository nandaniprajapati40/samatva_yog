import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  TransparentYogaPlayer,
  computeAsanaScrollVh,
  formatAsanaFrameUrl,
} from '../scroll';
import type {
  ActiveAsanaState,
  AsanaEntry,
} from '../../types/asanaLibrary';
import { AsanaInstructionPanel } from './AsanaInstructionPanel';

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

const SECTION_EASE = [0.22, 1, 0.36, 1] as const;
const STEP_DURATION_MS = 1400;

function resolvePeakStepIndex(asana: AsanaEntry): number {
  const holdIdx = asana.steps.findIndex((step) => step.phase === 'hold');
  if (holdIdx >= 0) return holdIdx;
  return Math.max(0, Math.floor((asana.steps.length - 1) / 2));
}

/**
 * Reusable pinned/sticky editorial section for real-photo asana sequences
 * in `library.json`. Combines all steps into a single looping video-like
 * sequence while keeping every step intact and synchronized.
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
  const initialIndex = isReduced ? peakStepIndex : 0;
  const totalSteps = Math.max(1, asana.steps.length);

  const [activeStepIndex, setActiveStepIndex] = useState(initialIndex);
  const [scrollDirection, setScrollDirection] = useState<1 | -1 | 0>(1);
  const [isInView, setIsInView] = useState(isFirst);
  const loopClockRef = useRef<number | null>(null);
  const loopElapsedRef = useRef(0);

  const isSparse = asana.media.frameCount <= 12;
  const isVideoMode =
    !isReduced && isInView && isSparse && asana.steps.length > 1;

  useEffect(() => {
    if (isReduced) {
      setActiveStepIndex(peakStepIndex);
    }
  }, [isReduced, peakStepIndex]);

  const defaultVhPerUnit = isSparse ? 150 : 175;
  const travelVh = isReduced ? 0 : computeAsanaScrollVh(asana, defaultVhPerUnit);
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
      { rootMargin: '-25% 0px -25% 0px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [asanaIndex, onBecomeActive]);

  // Combined 4-step continuous video-like loop synced with the active step indicator.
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
      if (isReduced) return;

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
    [asanaIndex, isReduced, onBecomeActive]
  );

  const auraShiftY = 58 + (activeStepIndex % 2 === 0 ? -3 : 3);
  const controlledVideoProgress =
    isVideoMode && totalSteps > 1 ? activeStepIndex / (totalSteps - 1) : undefined;

  // Preload sparse frame URLs so looping video transitions are instant with zero blink.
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

  const activeFrameUrl =
    sparseFrameUrls.length > 0
      ? sparseFrameUrls[Math.min(activeStepIndex, sparseFrameUrls.length - 1)]
      : asana.media.poster;

  return (
    <section
      ref={sectionRef}
      id={`asana-${asana.id}`}
      data-testid={`asana-section-${asana.id}`}
      aria-label={`${asana.sanskritName} — ${asana.englishName}`}
      className="relative w-full border-t border-samatva-linen/70 bg-samatva-bg"
      style={
        travelVh > 0
          ? { height: `calc(${travelVh}vh + 100svh)` }
          : { minHeight: '100svh' }
      }
    >
      <div className="sticky top-0 flex h-[100svh] w-full flex-col overflow-hidden bg-samatva-bg">
        <motion.div
          initial={isReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: isReduced ? 0 : 0.75, ease: SECTION_EASE }}
          className="mx-auto flex h-full w-full max-w-[1440px] flex-col pt-14 sm:pt-16 lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-10 lg:px-12 lg:pb-8 lg:pr-24 lg:pt-20 xl:gap-14 xl:px-16 xl:pr-28"
        >
          {/* Real transparent cutout pose sequence — smooth scroll step transitions */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pt-2 lg:h-[82svh] lg:flex-none lg:px-0 lg:pt-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out"
              style={{
                background: `radial-gradient(ellipse at 50% ${auraShiftY}%, rgba(245,239,228,0.84) 0%, rgba(252,249,244,0) 70%)`,
              }}
            />
            <div className="relative z-10 h-full w-full">
              {isSparse && !isReduced && sparseFrameUrls.length > 1 ? (
                <motion.div
                  className="relative flex h-full w-full items-center justify-center overflow-hidden"
                  animate={{
                    y: [0, -5, 0],
                    scale: [1, 1.016, 1],
                  }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <AnimatePresence mode="sync" initial={false}>
                    <motion.img
                      key={`${asana.id}-${activeStepIndex}`}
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
                <TransparentYogaPlayer
                  asana={asana}
                  progress={controlledVideoProgress}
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
              )}
            </div>
          </div>

          {/* Single responsive DOM instance: steps-first on mobile, panel-first on desktop */}
          <div className="relative z-20 flex shrink-0 flex-col border-t border-samatva-linen/80 bg-samatva-bg/96 px-5 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-3 sm:px-8 sm:pt-4 lg:max-w-[27rem] lg:border-t-0 lg:bg-transparent lg:p-0">
            <AsanaInstructionPanel
              asana={asana}
              categoryLabel={categoryLabel}
              activeStep={activeStep}
              activeStepIndex={activeStepIndex}
              totalSteps={asana.steps.length}
              scrollDirection={scrollDirection}
              isMotionPaused={isReduced}
              className="order-2 lg:order-1"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
