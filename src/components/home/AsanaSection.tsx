import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TransparentYogaPlayer,
  computeAsanaScrollVh,
  useScrollEngine,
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

const SECTION_EASE = [0.22, 1, 0.36, 1] as const;

function resolvePeakStepIndex(asana: AsanaEntry): number {
  const holdIdx = asana.steps.findIndex((step) => step.phase === 'hold');
  if (holdIdx >= 0) return holdIdx;
  return Math.max(0, Math.floor((asana.steps.length - 1) / 2));
}

/**
 * Reusable pinned/sticky editorial section for real-photo asana sequences
 * in `library.json`, smoothly crossfading between aligned steps on scroll.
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
  const { scrollToAsana } = useScrollEngine();

  const isReduced = isMotionPaused;
  const peakStepIndex = resolvePeakStepIndex(asana);
  const initialIndex = isReduced ? peakStepIndex : 0;

  const [activeStepIndex, setActiveStepIndex] = useState(initialIndex);
  const [asanaProgress, setAsanaProgress] = useState(isReduced ? 0.5 : 0);
  const [scrollDirection, setScrollDirection] = useState<1 | -1 | 0>(1);

  useEffect(() => {
    if (isReduced) {
      setActiveStepIndex(peakStepIndex);
    }
  }, [isReduced, peakStepIndex]);

  const isSparse = asana.media.frameCount <= 12;
  const defaultVhPerUnit = isSparse ? 150 : 175;
  const travelVh = isReduced ? 0 : computeAsanaScrollVh(asana, defaultVhPerUnit);
  const activeStep = asana.steps[activeStepIndex] ?? asana.steps[0] ?? null;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined' || !onBecomeActive) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            onBecomeActive(asanaIndex);
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [asanaIndex, onBecomeActive]);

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
      setAsanaProgress((prev) =>
        Math.abs(prev - state.progress) < 0.0015 ? prev : state.progress
      );

      const nextIdx = Math.max(0, state.activeStepIndex);
      setActiveStepIndex((prev) => (prev === nextIdx ? prev : nextIdx));
    },
    [asanaIndex, isReduced, onBecomeActive]
  );

  const handleSelectStep = useCallback(
    (step: AsanaInstructionStep, index: number) => {
      setScrollDirection(index >= activeStepIndex ? 1 : -1);
      setActiveStepIndex(index);
      if (isReduced) return;
      scrollToAsana(asana.id, {
        stepNumber: step.stepNumber,
        immediate: false,
      });
    },
    [activeStepIndex, asana.id, isReduced, scrollToAsana]
  );

  const auraShiftY = 58 + (activeStepIndex % 2 === 0 ? -3 : 3);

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

            {asana.steps.length > 1 && (
              <AsanaStepIndicator
                steps={asana.steps}
                activeStepIndex={activeStepIndex}
                asanaProgress={asanaProgress}
                isMotionPaused={isReduced}
                onSelectStep={handleSelectStep}
                className="order-1 mb-2 lg:order-2 lg:mb-0 lg:mt-7"
              />
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
