import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { LogoMedallion } from './LogoMedallion';

export interface ClosingQuietProps {
  featuredImageSrc?: string;
  featuredMobileSrc?: string;
  featuredImageAlt?: string;
  featuredHasAlpha?: boolean;
  featuredAspectRatio?: string;
  isMotionPaused?: boolean;
  onReturnTop: () => void;
}

const CLOSING_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Quiet serene closing beat placing the real shadow-free closing cutout
 * directly on the soft cream surface with gentle scroll-linked settle.
 */
export function ClosingQuiet({
  featuredImageSrc,
  featuredMobileSrc,
  featuredImageAlt = 'Real Samatva Yoga practice portrait',
  featuredHasAlpha = true,
  featuredAspectRatio = '0.75',
  isMotionPaused = false,
  onReturnTop,
}: ClosingQuietProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [isMotionPaused ? 0 : 28, 0]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [isMotionPaused ? 1 : 0.96, 1]);

  return (
    <footer
      ref={footerRef}
      id="closing"
      className="relative z-30 flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip border-t border-samatva-linen/90 bg-samatva-surface text-samatva-ink"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center px-6 pb-8 pt-20 text-center sm:px-10 lg:px-12 lg:pb-12 lg:pt-24">
        <div
          className={`flex w-full flex-col items-center ${
            featuredImageSrc
              ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:text-left xl:gap-20'
              : ''
          }`}
        >
          {featuredImageSrc && (
            <motion.figure
              style={{ y: portraitY, scale: portraitScale }}
              className="relative mb-5 flex shrink-0 items-center justify-center lg:mb-0"
            >
              <motion.div
                aria-hidden="true"
                animate={
                  isMotionPaused
                    ? { opacity: 0.72, scale: 1 }
                    : { opacity: [0.62, 0.92, 0.62], scale: [0.97, 1.04, 0.97] }
                }
                transition={{
                  duration: 4.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_58%,rgba(252,249,244,0.88)_0%,rgba(245,239,228,0)_68%)]"
              />
              {featuredHasAlpha ? (
                <motion.div
                  animate={
                    isMotionPaused
                      ? { y: 0, scale: 1 }
                      : { y: [0, -6, 0], scale: [1, 1.018, 1] }
                  }
                  transition={{
                    duration: 4.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="relative z-10 h-[38svh] max-h-[340px] sm:h-[44svh] sm:max-h-[400px] lg:h-[62svh] lg:max-h-[520px]"
                  style={{ aspectRatio: featuredAspectRatio }}
                >
                  <picture>
                    {featuredMobileSrc && (
                      <source media="(max-width: 767px)" srcSet={featuredMobileSrc} />
                    )}
                    <img
                      src={featuredImageSrc}
                      alt={featuredImageAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full select-none object-contain object-bottom lg:object-center"
                    />
                  </picture>
                </motion.div>
              ) : (
                <div className="relative z-10 inline-block border border-samatva-linen bg-white p-2 shadow-soft sm:p-2.5">
                  <div
                    className="h-[36svh] max-h-[320px] overflow-hidden bg-samatva-bg sm:h-[42svh] sm:max-h-[380px] lg:h-[60svh] lg:max-h-[500px]"
                    style={{ aspectRatio: featuredAspectRatio }}
                  >
                    <picture>
                      {featuredMobileSrc && (
                        <source media="(max-width: 767px)" srcSet={featuredMobileSrc} />
                      )}
                      <img
                        src={featuredImageSrc}
                        alt={featuredImageAlt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                    </picture>
                  </div>
                </div>
              )}
            </motion.figure>
          )}

          <motion.div
            initial={isMotionPaused ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: isMotionPaused ? 0 : 0.8, ease: CLOSING_EASE }}
            className={`flex flex-col items-center ${
              featuredImageSrc ? 'lg:items-start' : ''
            }`}
          >
            <LogoMedallion
              size="md"
              className="lg:h-20 lg:w-20"
              alt="Samatva Yoga emblem"
            />

            <p
              lang="sa"
              className="mt-4 font-devanagari text-[0.95rem] font-medium tracking-[0.05em] text-samatva-gold-ink lg:mt-6 lg:text-lg"
            >
              समत्वं योग उच्यते
            </p>

            <h2 className="mt-1.5 font-serif text-[clamp(1.85rem,3.6vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.015em] text-samatva-ink lg:mt-2.5">
              Equanimity is yoga.
            </h2>

            <p className="mt-2.5 max-w-[36ch] text-[0.9rem] leading-[1.6] text-samatva-muted sm:text-[0.975rem] lg:mt-4">
              Steady breath, unhurried movement, and stillness carried beyond the mat.
            </p>

            <button
              type="button"
              onClick={onReturnTop}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 border-b border-samatva-burgundy/40 px-1 text-sm font-medium text-samatva-burgundy transition-colors hover:border-samatva-burgundy hover:text-samatva-burgundy-deep lg:mt-8"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to the beginning</span>
            </button>
          </motion.div>
        </div>

        <motion.div
          initial={isMotionPaused ? false : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: isMotionPaused ? 0 : 0.75, ease: CLOSING_EASE }}
          className="mt-6 w-full max-w-md origin-left border-t border-samatva-linen pt-4 lg:mt-14 lg:max-w-full lg:pt-6 lg:text-left"
        >
          <p className="text-xs tracking-[0.04em] text-samatva-muted">
            © {new Date().getFullYear()} Samatva Yoga
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
