import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import type { AsanaEntry, AsanaInstructionStep } from '../../types/asanaLibrary';

export interface AsanaInstructionPanelProps {
  asana: AsanaEntry;
  categoryLabel?: string;
  activeStep: AsanaInstructionStep | null;
  activeStepIndex: number;
  totalSteps: number;
  scrollDirection?: 1 | -1 | 0;
  isMotionPaused?: boolean;
  stepIndicatorSlot?: ReactNode;
  className?: string;
}

const PHASE_LABELS: Record<string, string> = {
  entry: 'Entering',
  hold: 'Holding',
  transition: 'Moving',
  return: 'Returning',
};

/**
 * Editorial pose guidance panel showing the pose header, optional interactive
 * step list, synchronized step text (Why, What to do, Breathing, Alignment),
 * and collapsible Benefits & precautions.
 *
 * Updates synchronously with zero exit/enter gap so text never disappears or
 * falls out of sync with the displayed photograph.
 */
export function AsanaInstructionPanel({
  asana,
  categoryLabel,
  activeStep,
  activeStepIndex,
  totalSteps,
  stepIndicatorSlot,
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

  return (
    <div data-testid={`asana-panel-${asana.id}`} className={`flex flex-col ${className}`}>
      {/* Category, Sanskrit & English pose heading */}
      <div className="mb-4">
        <p className="flex flex-wrap items-center gap-2.5 text-xs font-medium tracking-[0.06em] text-samatva-muted">
          <span className="uppercase">{effectiveCategory}</span>
          {showDifficulty && (
            <>
              <span className="h-px w-4 bg-samatva-gold" aria-hidden="true" />
              <span className="capitalize">{asana.difficulty}</span>
            </>
          )}
        </p>

        <h2 className="mt-1.5 font-serif text-[clamp(1.9rem,3.4vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.015em] text-samatva-ink">
          {asana.sanskritName}
        </h2>

        <p className="mt-1 text-sm font-medium text-samatva-burgundy">
          {asana.englishName}
        </p>

        {asana.summary && (
          <p className="mt-2.5 text-sm leading-[1.6] text-samatva-muted">
            {asana.summary}
          </p>
        )}
      </div>

      {/* Interactive step list (when provided by AsanaSection) */}
      {stepIndicatorSlot && <div className="mb-5">{stepIndicatorSlot}</div>}

      {/* Thin warm-gold horizontal divider */}
      <div aria-hidden="true" className="mb-5 h-px w-full bg-samatva-gold/65" />

      {/* Active synchronized step guidance — renders immediately with zero blank gap */}
      {currentStep ? (
        <div
          aria-live="polite"
          data-testid={`active-step-${asana.id}`}
          data-step-number={currentStep.stepNumber}
          className="min-h-[12rem]"
        >
          <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums tracking-[0.05em] text-samatva-muted">
            <span className="font-semibold text-samatva-burgundy">
              Step {displayStepNum} of {displayTotal}
            </span>
            {phaseLabel && (
              <>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-samatva-gold" />
                <span>{phaseLabel}</span>
              </>
            )}
            {currentStep.sanskritName && (
              <>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-samatva-gold" />
                <span className="italic">{currentStep.sanskritName}</span>
              </>
            )}
          </p>

          <h3 className="mt-1.5 font-serif text-[1.45rem] font-medium leading-[1.18] text-samatva-ink sm:text-[1.6rem]">
            {currentStep.title}
          </h3>

          <dl className="mt-3.5 space-y-3 text-sm leading-[1.62] sm:text-[0.9375rem]">
            {currentStep.why && (
              <div className="border-l-2 border-samatva-gold pl-3.5">
                <dt className="font-semibold text-samatva-burgundy">Why</dt>
                <dd className="mt-0.5 text-samatva-ink">{currentStep.why}</dd>
              </div>
            )}

            <div>
              <dt className="inline font-semibold text-samatva-ink">What to do: </dt>
              <dd className="inline text-samatva-muted">{currentStep.whatToDo}</dd>
            </div>

            <div>
              <dt className="inline font-semibold text-samatva-ink">Breathing: </dt>
              <dd className="inline text-samatva-muted">{currentStep.breathing}</dd>
            </div>

            <div>
              <dt className="inline font-semibold text-samatva-ink">Alignment: </dt>
              <dd className="inline text-samatva-muted">{currentStep.alignment}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <p className="text-sm leading-relaxed text-samatva-muted">{asana.summary}</p>
      )}

      {/* Collapsible Benefits & precautions */}
      {hasNotes && (
        <div className="mt-6 border-t border-samatva-linen pt-3">
          <button
            type="button"
            aria-expanded={detailsOpen}
            aria-controls={detailsId}
            onClick={() => setDetailsOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-samatva-burgundy transition-colors hover:text-samatva-burgundy-deep"
          >
            <span>Benefits &amp; precautions</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                detailsOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {detailsOpen && (
            <div
              id={detailsId}
              className="mt-2 grid gap-5 border-t border-samatva-linen/70 pt-4 text-sm leading-[1.6] text-samatva-muted sm:grid-cols-2"
            >
              {asana.benefits.length > 0 && (
                <div>
                  <p className="mb-1.5 font-semibold text-samatva-ink">Benefits</p>
                  <ul className="space-y-1.5">
                    {asana.benefits.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-samatva-gold"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {asana.precautions.length > 0 && (
                <div>
                  <p className="mb-1.5 font-semibold text-samatva-ink">Precautions</p>
                  <ul className="space-y-1.5">
                    {asana.precautions.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-samatva-burgundy"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
