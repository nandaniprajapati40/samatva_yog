import { useEffect } from 'react';
import { ArrowDown } from 'lucide-react';
import type { AsanaHeroMetadata } from '../../types/asanaLibrary';
import { LogoMedallion } from './LogoMedallion';

export interface HeroPosterProps {
  hero: AsanaHeroMetadata | null;
  hasInteracted?: boolean;
  isMotionPaused?: boolean;
  onBeginScroll: () => void;
  onPosterReady?: () => void;
}

/**
 * Calm opening hero on crisp white showcasing the supplied Samatva Yoga logo
 * and the real transparent cutout photograph directly on the page canvas
 * with no frame, no gradient blob, no 3D model, and no added figure motion.
 */
export function HeroPoster({
  hero,
  onBeginScroll,
  onPosterReady,
}: HeroPosterProps) {
  useEffect(() => {
    if (!hero?.poster) {
      onPosterReady?.();
    }
  }, [hero?.poster, onPosterReady]);

  return (
    <section
      id="hero"
      aria-label="Samatva Yoga opening"
      className="relative w-full overflow-x-clip bg-samatva-bg pt-20 sm:pt-24 lg:pt-28"
    >
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-10 px-5 pb-14 sm:px-8 sm:pb-16 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12 lg:px-12 lg:pb-20 xl:px-16">
        {/* Editorial intro block with the exact supplied logo */}
        <div className="order-2 flex w-full max-w-xl flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
          <LogoMedallion
            variant="full"
            size="md"
            alt="Samatva Yoga — समत्वं योग उच्यते"
          />

          <p
            lang="sa"
            className="mt-6 text-sm font-medium tracking-[0.04em] text-samatva-burgundy sm:text-[0.95rem]"
          >
            समत्वं योग उच्यते
          </p>

          <div
            aria-hidden="true"
            className="mt-3 h-px w-14 bg-samatva-gold"
          />

          <h1 className="mt-4 font-serif text-[clamp(2.6rem,5.2vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.02em] text-samatva-ink">
            Samatva Yoga
          </h1>

          <p className="mt-4 max-w-[46ch] text-[0.95rem] leading-[1.7] text-samatva-muted sm:text-base">
            A calm, clear guide to yoga practice — pairing real pose photographs with plain-language
            guidance on why each step matters, what to do, how to breathe, and how to align, alongside
            practical studio information.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <button
              type="button"
              onClick={onBeginScroll}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-samatva-burgundy px-6 text-sm font-medium text-white transition-colors hover:bg-samatva-burgundy-deep"
              aria-label="Explore the guided poses"
            >
              <span>Explore poses</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href="#schedule"
              className="inline-flex min-h-[44px] items-center rounded-full border border-samatva-burgundy/40 bg-samatva-bg px-6 text-sm font-medium text-samatva-burgundy transition-colors hover:border-samatva-burgundy hover:bg-samatva-surface"
            >
              Class schedule
            </a>
          </div>
        </div>

        {/* Real transparent cutout photograph directly on white — no frame, no extra movement */}
        <div className="order-1 flex w-full items-center justify-center lg:order-2">
          {hero?.poster && (
            <picture className="flex max-h-[440px] w-full items-center justify-center sm:max-h-[500px] lg:h-[72svh] lg:max-h-[680px]">
              {hero.mobilePoster && (
                <source media="(max-width: 767px)" srcSet={hero.mobilePoster} />
              )}
              <img
                src={hero.poster}
                alt={hero.alt}
                width={hero.width}
                height={hero.height}
                loading="eager"
                decoding="async"
                onLoad={onPosterReady}
                onError={onPosterReady}
                className="h-auto max-h-[440px] w-auto max-w-full select-none object-contain sm:max-h-[500px] lg:h-full lg:max-h-[680px]"
              />
            </picture>
          )}
        </div>
      </div>
    </section>
  );
}
