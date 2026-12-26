import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { AsanaEntry, AsanaInstructionStep } from '../../types/asanaLibrary';

export interface AsanaInstructionPanelProps {
  asana: AsanaEntry;
  categoryLabel?: string;
  activeStep: AsanaInstructionStep | null;
  activeStepIndex: number;
  totalSteps: number;
  /** Scroll direction (`1` forward, `-1` reverse, `0` initial) for mirrored step glide. */
  scrollDirection?: 1 | -1 | 0;
  isMotionPaused?: boolean;
  className?: string;
}

const PHASE_LABELS: Record<string, string> = {
  entry: 'Entering',
  hold: 'Holding',
  transition: 'Moving',
  return: 'Returning',
};

const STEP_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Single responsive editorial instruction panel showing ONLY the active
 * synchronized step with directional Framer Motion enter/exit choreography
 * and smooth animated Benefits & precautions drawer.
 */
export function AsanaInstructionPanel({
  asana,
  categoryLabel,
  activeStep,
  activeStepIndex,
  totalSteps,
  scrollDirection = 1,
  isMotionPaused = false,
  className = '',
}: AsanaInstructionPanelProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsId = useId();
  const hasNotes = asana.benefits.length > 0 || asana.precautions.length > 0;

  const currentStep = activeStep ?? asana.steps[0] ?? null;
  const displayStepNum = currentStep
    ? String(currentStep.stepNumber).padStart(2, '0')
    : String(Math.max(1, activeStepIndex + 1)).padStart(2, '0');
  const displayTotal = String(Math.max(1, totalSteps)).padStart(2, '0');
  const phaseLabel = currentStep?.phase ? PHASE_LABELS[currentStep.phase] : undefined;

  const effectiveCategory = categoryLabel ?? asana.category;
  const showDifficulty =
    Boolean(asana.difficulty) &&
    asana.difficulty!.trim().toLowerCase() !== effectiveCategory.trim().toLowerCase();

  // Mirror vertical glide when scrolling upward vs downward
  const dir = scrollDirection === -1 ? -1 : 1;
  const stepInitial = isMotionPaused ? false : { opacity: 0, y: dir * 10 };
  const stepExit = isMotionPaused ? undefined : { opacity: 0, y: dir * -8 };

  return (
    <div data-testid={`asana-panel-${asana.id}`} className={`flex flex-col ${className}`}>
      {/* Subtle category & Sanskrit + English header */}
      <div className="mb-2.5 lg:mb-5">
        <p className="flex items-center gap-2.5 text-xs font-medium tracking-[0.06em] text-samatva-gold-ink">
          <span>{effectiveCategory}</span>
          {showDifficulty && (
            <>
              <span className="h-px w-4 bg-samatva-gold/70" aria-hidden="true" />
              <span className="font-normal capitalize text-samatva-muted">{asana.difficulty}</span>
            </>
          )}
        </p>

        <h2 className="mt-1 font-serif text-[clamp(1.45rem,4.4vw,1.9rem)] font-medium leading-[1.06] tracking-[-0.015em] text-samatva-ink lg:mt-1.5 lg:text-[clamp(2rem,3vw,2.85rem)]">
          {asana.sanskritName}
        </h2>

        <p className="mt-0.5 text-xs font-medium text-samatva-burgundy lg:mt-1 lg:text-sm">
          {asana.englishName}
        </p>
      </div>

      {/* Animated hairline divider */}
      <motion.div
        aria-hidden="true"
        initial={isMotionPaused ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: isMotionPaused ? 0 : 0.7, ease: STEP_EASE }}
        className="mb-2.5 h-px w-full origin-left bg-samatva-linen lg:mb-5"
      />

      {/* Active synchronized step ONLY — directional forward/reverse animation */}
      {currentStep ? (
        <div className="relative min-h-[7.25rem] lg:min-h-[11.5rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentStep.id}
              initial={stepInitial}
              animate={{ opacity: 1, y: 0 }}
              exit={stepExit}
              transition={{ duration: isMotionPaused ? 0 : 0.28, ease: STEP_EASE }}
              aria-live="polite"
              data-testid={`active-step-${asana.id}`}
              data-step-number={currentStep.stepNumber}
            >
              <p className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs tabular-nums tracking-[0.06em] text-samatva-muted">
                <span className="font-semibold text-samatva-burgundy">
                  Step {displayStepNum} of {displayTotal}
                </span>
                {phaseLabel && (
                  <>
                    <span aria-hidden="true" className="text-samatva-gold">
                      /
                    </span>
                    <span>{phaseLabel}</span>
                  </>
                )}
              </p>

              <h3 className="mt-1 font-serif text-[1.18rem] font-medium leading-[1.15] text-samatva-ink lg:mt-1.5 lg:text-[1.5rem]">
                {currentStep.title}
              </h3>

              {currentStep.why && (
                <p className="mt-2 border-l-2 border-samatva-gold pl-3 text-[0.8125rem] italic leading-[1.48] text-samatva-burgundy lg:mt-3 lg:text-[0.9375rem] lg:leading-[1.55]">
                  <span className="font-semibold not-italic text-samatva-burgundy">Why: </span>
                  {currentStep.why}
                </p>
              )}

              <dl className="mt-2 space-y-1.5 text-[0.8125rem] leading-[1.45] lg:mt-3.5 lg:space-y-2.5 lg:text-[0.9375rem] lg:leading-[1.58]">
                <div>
                  <dt className="inline font-medium text-samatva-ink">What to do: </dt>
                  <dd className="inline text-samatva-muted">{currentStep.whatToDo}</dd>
                </div>

                <div>
                  <dt className="inline font-medium text-samatva-ink">Breathing: </dt>
                  <dd className="inline text-samatva-muted">{currentStep.breathing}</dd>
                </div>

                <div>
                  <dt className="inline font-medium text-samatva-ink">Alignment: </dt>
                  <dd className="inline text-samatva-muted">{currentStep.alignment}</dd>
                </div>
              </dl>
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <p className="text-sm leading-relaxed text-samatva-muted">{asana.summary}</p>
      )}

      {/* Smooth collapsible Benefits & precautions toggle */}
      {hasNotes && (
        <div className="mt-3 border-t border-samatva-linen/80 pt-2 lg:mt-6 lg:border-samatva-linen lg:pt-4">
          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls={detailsId}
            onClick={() => setDetailsOpen((prev) => !prev)}
            className="inline-flex min-h-[36px] items-center gap-2 text-xs font-medium tracking-[0.03em] text-samatva-burgundy transition-colors hover:text-samatva-burgundy-deep"
          >
            <span>Benefits &amp; precautions</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-300 ${
                detailsOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {detailsOpen && (
              <motion.div
                id={detailsId}
                initial={isMotionPaused ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={isMotionPaused ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: isMotionPaused ? 0 : 0.3, ease: STEP_EASE }}
                className="overflow-hidden"
              >
                <div className="grid max-h-28 gap-3 overflow-y-auto pr-1 pt-2 text-xs leading-[1.55] text-samatva-muted lg:max-h-none lg:grid-cols-2 lg:gap-5 lg:overflow-visible lg:pr-0 lg:pt-3 lg:text-[0.8125rem]">
                  {asana.benefits.length > 0 && (
                    <div>
                      <p className="mb-1 font-medium text-samatva-ink">Benefits</p>
                      <ul className="space-y-1">
                        {asana.benefits.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span aria-hidden="true" className="text-samatva-gold-ink">
                              –
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {asana.precautions.length > 0 && (
                    <div>
                      <p className="mb-1 font-medium text-samatva-ink">Precautions</p>
                      <ul className="space-y-1">
                        {asana.precautions.map((item) => (
                          <li key={item} className="flex gap-2">
                            <span aria-hidden="true" className="text-samatva-burgundy">
                              –
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
