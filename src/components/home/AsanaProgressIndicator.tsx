import type { AsanaEntry } from '../../types/asanaLibrary';

export interface AsanaProgressIndicatorProps {
  asanas: AsanaEntry[];
  activeAsanaIndex: number;
  visible: boolean;
  onJumpToAsana: (asana: AsanaEntry, index: number) => void;
}

/**
 * Scalable right-margin rail showing position across any number of verified
 * asanas (compact dots + hover/active label; switches to clean numeric window
 * when library exceeds 12 asanas).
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
      className={`fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end transition-opacity duration-500 xl:right-8 lg:flex ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <p className="mb-3 text-[0.6875rem] font-medium tabular-nums tracking-[0.08em] text-samatva-gold-ink">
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
                className={`group flex items-center gap-2.5 rounded-full pl-2 pr-1 focus-visible:outline-samatva-burgundy ${
                  compactMode ? 'min-h-[16px]' : 'min-h-[26px]'
                }`}
              >
                <span
                  className={`whitespace-nowrap rounded-full bg-samatva-bg/92 px-2 py-0.5 font-serif text-[0.8rem] italic backdrop-blur-sm transition-all duration-300 ${
                    isActive
                      ? 'font-medium text-samatva-burgundy opacity-100'
                      : 'pointer-events-none translate-x-1 text-samatva-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'
                  }`}
                >
                  {asana.sanskritName}
                </span>
                <span
                  aria-hidden="true"
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'h-5 w-[2.5px] bg-samatva-burgundy'
                      : index < clamped
                        ? 'h-2 w-[2px] bg-samatva-gold'
                        : compactMode
                          ? 'h-1.5 w-[2px] bg-samatva-ink/20 group-hover:h-3 group-hover:bg-samatva-gold-ink'
                          : 'h-2.5 w-[2px] bg-samatva-ink/25 group-hover:h-3.5 group-hover:bg-samatva-gold-ink'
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
