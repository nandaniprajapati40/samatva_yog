import { Pause, Play } from 'lucide-react';
import { LogoMedallion } from './LogoMedallion';

export interface HomeHeaderProps {
  scrollProgress: number;
  activeChapterLabel?: string;
  isScrolled: boolean;
  isMotionPaused: boolean;
  onToggleMotion: () => void;
  onReturnTop: () => void;
  showChapterLabel: boolean;
}

export function HomeHeader({
  scrollProgress,
  activeChapterLabel,
  isScrolled,
  isMotionPaused,
  onToggleMotion,
  onReturnTop,
  showChapterLabel,
}: HomeHeaderProps) {
  const clampedProgress = Math.max(0, Math.min(1, scrollProgress));

  return (
    <header
      className={`samatva-header-pad fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        isScrolled
          ? 'samatva-ivory-glass border-b border-samatva-linen/80'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="relative mx-auto flex h-14 max-w-[1600px] items-center justify-between px-5 sm:h-16 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={onReturnTop}
          className="group flex min-h-[44px] items-center gap-3 rounded-full pr-2 text-left transition-opacity hover:opacity-85"
          aria-label="Samatva Yoga — return to top"
        >
          <LogoMedallion size="sm" alt="Samatva Yoga emblem" />
          <span className="font-serif text-[1.1875rem] font-medium tracking-[0.015em] text-samatva-ink sm:text-[1.3125rem]">
            Samatva Yoga
          </span>
        </button>

        <div className="flex items-center gap-4 sm:gap-6">
          <div
            aria-hidden={!showChapterLabel}
            className={`hidden items-center gap-2.5 text-sm text-samatva-muted transition-opacity duration-300 lg:flex ${
              showChapterLabel && activeChapterLabel ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="h-px w-5 bg-samatva-gold" aria-hidden="true" />
            <span className="font-serif text-[0.975rem] italic text-samatva-ink">
              {activeChapterLabel ?? ''}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleMotion}
            aria-pressed={isMotionPaused}
            aria-label={isMotionPaused ? 'Resume motion' : 'Pause motion'}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-samatva-linen bg-samatva-bg/90 px-3.5 text-xs font-medium tracking-[0.02em] text-samatva-ink backdrop-blur-sm transition-colors hover:border-samatva-burgundy/45 hover:text-samatva-burgundy"
          >
            {isMotionPaused ? (
              <>
                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Hairline session progress along bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-samatva-burgundy/80 transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${clampedProgress})` }}
        />
      </div>
    </header>
  );
}
