import { useEffect, useState } from 'react';
import { Menu, Pause, Play, X } from 'lucide-react';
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

const NAV_LINKS = [
  { href: '#asana-categories', label: 'Poses' },
  { href: '#about', label: 'About' },
  { href: '#schedule', label: 'Schedule' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#author', label: 'Author' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
] as const;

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
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`samatva-header-pad fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${
        isScrolled || menuOpen
          ? 'border-samatva-linen bg-samatva-bg'
          : 'border-transparent bg-samatva-bg'
      }`}
    >
      <div className="relative mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            onReturnTop();
          }}
          className="group flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-sm pr-2 text-left transition-opacity hover:opacity-85"
          aria-label="Samatva Yoga — return to top"
        >
          <LogoMedallion variant="mark" size="sm" alt="Samatva Yoga emblem" />
          <span className="font-serif text-[1.2rem] font-semibold tracking-[0.015em] text-samatva-ink sm:text-[1.35rem]">
            Samatva Yoga
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-[44px] items-center px-3 text-[0.8125rem] font-medium text-samatva-muted transition-colors hover:text-samatva-burgundy"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {showChapterLabel && activeChapterLabel && (
            <span className="hidden items-center gap-2 text-sm text-samatva-muted xl:inline-flex">
              <span className="h-px w-4 bg-samatva-gold" aria-hidden="true" />
              <span className="font-serif text-[0.95rem] italic text-samatva-ink">
                {activeChapterLabel}
              </span>
            </span>
          )}

          <button
            type="button"
            onClick={onToggleMotion}
            aria-pressed={isMotionPaused}
            aria-label={isMotionPaused ? 'Resume motion' : 'Pause motion'}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-samatva-linen bg-samatva-bg px-3.5 text-xs font-medium tracking-[0.02em] text-samatva-ink transition-colors hover:border-samatva-burgundy hover:text-samatva-burgundy"
          >
            {isMotionPaused ? (
              <>
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-site-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-samatva-linen bg-samatva-bg text-samatva-ink transition-colors hover:border-samatva-burgundy hover:text-samatva-burgundy lg:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-site-nav"
          aria-label="Mobile navigation"
          className="border-t border-samatva-linen bg-samatva-bg px-4 py-3 lg:hidden"
        >
          <ul className="grid grid-cols-2 gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[44px] items-center px-3 text-sm font-medium text-samatva-ink transition-colors hover:bg-samatva-surface hover:text-samatva-burgundy"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Thin hairline reading progress rule along bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-samatva-linen/60"
      >
        <div
          className="h-full origin-left bg-samatva-burgundy"
          style={{ transform: `scaleX(${clampedProgress})` }}
        />
      </div>
    </header>
  );
}
