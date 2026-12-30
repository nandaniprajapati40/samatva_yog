import type { AsanaEntry } from '../../types/asanaLibrary';

export interface AsanaProgressIndicatorProps {
  asanas: AsanaEntry[];
  activeAsanaIndex: number;
  visible: boolean;
  onJumpToAsana: (asana: AsanaEntry, index: number) => void;
}

/**
 * Quiet right-edge position rail for jumping between pose sections on desktop.
 * Uses solid white labels (no glass blur) and maroon/neutral text (no gold text on white).
 */
export function AsanaProgressIndicator({
  asanas,
  activeAsanaIndex,
  visible,
  onJumpToAsana,
}: AsanaProgressIndicatorProps) {
  if (asanas.length === 0) return null;

  const clamped = Math.max(0, Math.min(asanas.length - 1, activeAsanaIndex));
  const compactMode = asanas.length > 12;
  const active = asanas[clamped];

  return (
    <nav
      aria-label="Asana library progress"
      className={`fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end transition-opacity duration-300 xl:right-6 lg:flex ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <p className="mb-3 text-[0.6875rem] font-medium tabular-nums tracking-[0.08em] text-samatva-muted">
        {String(clamped + 1).padStart(2, '0')} / {String(asanas.length).padStart(2, '0')}
      </p>

      <ol className={`flex flex-col items-end ${compactMode ? 'gap-1.5' : 'gap-2.5'}`}>
        {asanas.map((asana, index) => {
          const isActive = index === clamped;
          return (
            <li key={asana.id}>
              <button
                type="button"
                onClick={() => onJumpToAsana(asana, index)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`Jump to asana ${index + 1} of ${asanas.length}: ${asana.sanskritName} (${asana.englishName})`}
                className="group flex min-h-[32px] items-center gap-2 rounded-full pl-2 pr-1"
              >
                <span
                  className={`whitespace-nowrap rounded-full border border-samatva-linen bg-samatva-bg px-2.5 py-0.5 font-serif text-[0.85rem] italic transition-opacity duration-200 ${
                    isActive
                      ? 'font-medium text-samatva-burgundy opacity-100'
                      : 'pointer-events-none text-samatva-muted opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  }`}
                >
                  {asana.sanskritName}
                </span>
                <span
                  aria-hidden="true"
                  className={`block rounded-full transition-colors duration-200 ${
                    isActive
                      ? 'h-5 w-[3px] bg-samatva-burgundy'
                      : index < clamped
                        ? 'h-2.5 w-[2px] bg-samatva-gold'
                        : 'h-2.5 w-[2px] bg-samatva-linen group-hover:bg-samatva-burgundy/60'
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ol>

      {active && <span className="sr-only">Current asana: {active.sanskritName}</span>}
    </nav>
  );
}
