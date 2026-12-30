import { useRef, type KeyboardEvent } from 'react';
import type { AsanaInstructionStep } from '../../types/asanaLibrary';

export interface AsanaStepIndicatorProps {
  steps: AsanaInstructionStep[];
  activeStepIndex: number;
  asanaProgress?: number;
  isMotionPaused?: boolean;
  onSelectStep: (step: AsanaInstructionStep, index: number) => void;
  className?: string;
}

/**
 * Accessible, touch-friendly step list with click selection and arrow-key
 * navigation (`ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End`).
 * Clearly marks the active step with maroon + `aria-current="step"`.
 * Warm gold is used strictly as a thin completed-step hairline/dot, never text.
 */
export function AsanaStepIndicator({
  steps,
  activeStepIndex,
  onSelectStep,
  className = '',
}: AsanaStepIndicatorProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (steps.length === 0) return null;

  const clamped = activeStepIndex < 0 ? 0 : Math.min(steps.length - 1, activeStepIndex);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let targetIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      targetIndex = (index + 1) % steps.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      targetIndex = (index - 1 + steps.length) % steps.length;
    } else if (event.key === 'Home') {
      targetIndex = 0;
    } else if (event.key === 'End') {
      targetIndex = steps.length - 1;
    }

    if (targetIndex !== null) {
      event.preventDefault();
      const targetStep = steps[targetIndex];
      onSelectStep(targetStep, targetIndex);
      buttonRefs.current[targetIndex]?.focus();
    }
  };

  return (
    <nav aria-label="Pose steps" className={`w-full ${className}`}>
      <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1 lg:gap-1">
        {steps.map((step, index) => {
          const isCurrent = index === clamped;
          const isCompleted = index < clamped;
          const num = String(step.stepNumber).padStart(2, '0');

          return (
            <li key={step.id}>
              <button
                ref={(el) => {
                  buttonRefs.current[index] = el;
                }}
                type="button"
                onClick={() => onSelectStep(step, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`Step ${num}: ${step.title}`}
                className={`flex min-h-[44px] w-full items-center gap-3 border px-3 py-2 text-left text-sm transition-colors ${
                  isCurrent
                    ? 'border-samatva-burgundy bg-samatva-burgundy font-medium text-white'
                    : isCompleted
                      ? 'border-samatva-linen bg-samatva-surface text-samatva-ink hover:border-samatva-burgundy/60'
                      : 'border-samatva-linen bg-samatva-bg text-samatva-muted hover:border-samatva-burgundy/60 hover:text-samatva-ink'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    isCurrent
                      ? 'bg-samatva-gold-soft'
                      : isCompleted
                        ? 'bg-samatva-gold'
                        : 'bg-samatva-linen'
                  }`}
                />
                <span className="shrink-0 tabular-nums text-xs font-semibold tracking-[0.04em]">
                  {num}
                </span>
                <span className="min-w-0 flex-1 truncate">{step.title}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
