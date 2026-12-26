import { motion } from 'framer-motion';
import type { AsanaInstructionStep } from '../../types/asanaLibrary';

export interface AsanaStepIndicatorProps {
  steps: AsanaInstructionStep[];
  activeStepIndex: number;
  /** Continuous `0..1` progress across the whole asana for smooth scrubbed track fill. */
  asanaProgress?: number;
  isMotionPaused?: boolean;
  onSelectStep: (step: AsanaInstructionStep, index: number) => void;
  className?: string;
}

/**
 * Single responsive step timeline with continuous scrubbed progress hairline:
 * compact horizontal pills on mobile/tablet and a delicate vertical rail on
 * desktop (`lg+`). Highlights current step and distinguishes completed vs upcoming.
 */
export function AsanaStepIndicator({
  steps,
  activeStepIndex,
  asanaProgress,
  isMotionPaused = false,
  onSelectStep,
  className = '',
}: AsanaStepIndicatorProps) {
  if (steps.length === 0) return null;

  const clamped = activeStepIndex < 0 ? 0 : Math.min(steps.length - 1, activeStepIndex);
  const fallbackFill = steps.length > 1 ? clamped / (steps.length - 1) : 1;
  const fillFraction =
    typeof asanaProgress === 'number'
      ? Math.max(0, Math.min(1, asanaProgress))
      : fallbackFill;

  return (
    <nav
      aria-label="Asana movement steps"
      className={`overflow-x-auto pb-1 lg:overflow-visible lg:pb-0 ${className}`}
    >
      {/* Mobile / tablet compact scrubbed hairline beneath step pills */}
      <div
        aria-hidden="true"
        className="mb-2 h-[1.5px] w-full overflow-hidden rounded-full bg-samatva-linen/80 lg:hidden"
      >
        <div
          className="h-full origin-left bg-samatva-burgundy/80 transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${Math.max(0.06, fillFraction)})` }}
        />
      </div>

      <ol className="relative flex flex-row items-center gap-1.5 lg:flex-col lg:items-stretch lg:gap-1 lg:border-l lg:border-samatva-linen/85 lg:pl-4">
        {/* Continuous vertical maroon progress fill synced to exact scroll progress */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -left-px bottom-0 top-0 hidden w-[2px] origin-top rounded-full bg-samatva-burgundy/80 transition-transform duration-150 ease-out lg:block"
          style={{ transform: `scaleY(${Math.max(0.04, fillFraction)})` }}
        />

        {steps.map((step, index) => {
          const isCurrent = index === clamped;
          const isCompleted = index < clamped;
          const num = String(step.stepNumber).padStart(2, '0');

          return (
            <li key={step.id} className="relative shrink-0 lg:shrink">
              {/* Desktop animated dot/bar tick */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{
                  scaleY: isCurrent ? 1 : 0.72,
                  scaleX: isCurrent ? 1.1 : 1,
                }}
                transition={
                  isMotionPaused
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 380, damping: 28 }
                }
                className={`absolute -left-[calc(1rem+2.5px)] top-1/2 hidden -translate-y-1/2 rounded-full transition-colors duration-300 lg:block ${
                  isCurrent
                    ? 'h-4 w-[4px] bg-samatva-burgundy shadow-[0_0_0_3px_rgba(75,15,23,0.12)]'
                    : isCompleted
                      ? 'h-2 w-[3px] bg-samatva-gold'
                      : 'h-1.5 w-[3px] bg-samatva-linen'
                }`}
              />
              <button
                type="button"
                onClick={() => onSelectStep(step, index)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Step ${num}: ${step.title}`}
                className={`group flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full px-2.5 text-xs tabular-nums transition-all duration-300 lg:min-h-[32px] lg:w-full lg:items-baseline lg:justify-start lg:gap-2.5 lg:rounded lg:px-1.5 lg:py-1 lg:text-left ${
                  isCurrent
                    ? 'bg-samatva-burgundy font-medium text-samatva-bg lg:bg-transparent lg:text-samatva-ink'
                    : isCompleted
                      ? 'bg-samatva-cream text-samatva-gold-ink hover:bg-samatva-linen lg:bg-transparent lg:text-samatva-muted lg:hover:bg-transparent lg:hover:text-samatva-ink'
                      : 'text-samatva-muted hover:bg-samatva-surface hover:text-samatva-ink lg:text-samatva-muted/65 lg:hover:bg-transparent lg:hover:text-samatva-ink'
                }`}
              >
                <span
                  className={`shrink-0 tracking-[0.06em] ${
                    isCurrent
                      ? 'lg:font-semibold lg:text-samatva-burgundy'
                      : isCompleted
                        ? 'lg:font-medium lg:text-samatva-gold-ink'
                        : 'lg:text-samatva-muted/60'
                  }`}
                >
                  {num}
                </span>
                <span
                  className={`hidden truncate text-xs transition-all duration-300 lg:inline ${
                    isCurrent ? 'translate-x-0.5 font-medium text-samatva-ink' : 'font-normal'
                  }`}
                >
                  {step.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
