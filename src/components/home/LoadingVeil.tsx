import { LogoMedallion } from './LogoMedallion';

export interface LoadingVeilProps {
  progress: number;
  ready: boolean;
}

/**
 * Editorial warm-ivory loading veil fading out cleanly once the hero poster
 * and initial sequence frames are ready. Never renders a dark flash or spinner.
 */
export function LoadingVeil({ progress, ready }: LoadingVeilProps) {
  const pct = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      data-testid="loading-veil"
      aria-busy={!ready}
      aria-live="polite"
      aria-hidden={ready}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-samatva-bg px-6 transition-opacity duration-700 ease-out ${
        ready ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center">
        <div className="samatva-veil-breath">
          <LogoMedallion size="md" alt="" />
        </div>

        <p className="mt-6 font-serif text-2xl font-medium tracking-[0.015em] text-samatva-ink">
          Samatva Yoga
        </p>

        <div
          role="progressbar"
          aria-label="Preparing yoga sequence"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="mt-6 h-[1.5px] w-40 overflow-hidden bg-samatva-linen"
        >
          <div
            className="h-full origin-left bg-samatva-burgundy transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${Math.max(0.06, pct / 100)})` }}
          />
        </div>

        <span className="mt-3 text-xs tabular-nums tracking-[0.08em] text-samatva-muted">
          {pct > 0 ? `${pct}%` : 'Preparing practice'}
        </span>
      </div>
    </div>
  );
}
