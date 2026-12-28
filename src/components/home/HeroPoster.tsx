import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import type { AsanaHeroMetadata } from '../../types/asanaLibrary';
import { YoginiModelStage } from './YoginiModelStage';

export interface HeroPosterProps {
  hero: AsanaHeroMetadata | null;
  hasInteracted: boolean;
  isMotionPaused?: boolean;
  onBeginScroll: () => void;
  onPosterReady?: () => void;
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Opening full-viewport hero on serene warm ivory showcasing the clean,
 * shadow-free real yoga practitioner directly on the page canvas.
 */
export function HeroPoster({
  hero,
  hasInteracted,
  isMotionPaused = false,
  onBeginScroll,
  onPosterReady,
}: HeroPosterProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const modelSrc = hero?.model3d?.src ?? null;

  const [modelAvailable, setModelAvailable] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [modelFailed, setModelFailed] = useState(false);

  // Verify the .glb actually exists (and is not a Vite/SPA HTML fallback).
  useEffect(() => {
    setModelAvailable(false);
    setModelReady(false);
    setModelFailed(false);

    if (!modelSrc || typeof fetch !== 'function') {
      return;
    }

    const controller = new AbortController();
    fetch(modelSrc, { method: 'HEAD', signal: controller.signal })
      .then((res) => {
        const contentType = res.headers.get('content-type') ?? '';
        const isBinaryModel = res.ok && !contentType.toLowerCase().includes('text/html');
        if (isBinaryModel) {
          setModelAvailable(true);
        }
      })
      .catch(() => {
        // Silent fallback to poster.webp when the .glb is missing or offline.
      });

    return () => controller.abort();
  }, [modelSrc]);

  const handleModelReady = useCallback(() => {
    setModelReady(true);
    onPosterReady?.();
  }, [onPosterReady]);

  const handleModelError = useCallback(() => {
    setModelFailed(true);
    setModelReady(false);
  }, []);

  const show3DStage = Boolean(hero?.model3d && modelAvailable && !modelFailed);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const figureY = useTransform(scrollYProgress, [0, 1], [0, isMotionPaused ? 0 : 42]);
  const figureScale = useTransform(scrollYProgress, [0, 1], [1, isMotionPaused ? 1 : 0.965]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, isMotionPaused ? 0 : -24]);
  const heroFade = useTransform(scrollYProgress, [0, 0.85], [1, isMotionPaused ? 1 : 0.25]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Samatva Yoga opening"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-x-clip bg-samatva-bg pt-16 sm:pt-20 lg:flex-row lg:items-center lg:pt-14"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center px-5 pb-8 sm:px-8 lg:grid lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:items-center lg:gap-10 lg:px-12 lg:pb-12 xl:px-16">
        {/* Real transparent cutout portrait directly on ivory */}
        <motion.div
          style={{ y: figureY, scale: figureScale, opacity: heroFade }}
          initial={isMotionPaused ? false : { opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: isMotionPaused ? 0 : 0.95, ease: EDITORIAL_EASE }}
          className="relative order-1 flex w-full flex-1 items-center justify-center lg:order-2 lg:h-[82svh]"
        >
          {/* Whisper-soft organic breathing ivory aura behind the practitioner */}
          <motion.div
            aria-hidden="true"
            animate={
              isMotionPaused
                ? { opacity: 0.78, scale: 1 }
                : { opacity: [0.62, 0.95, 0.62], scale: [0.97, 1.045, 0.97] }
            }
            transition={{
              duration: 4.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_58%,rgba(245,239,228,0.88)_0%,rgba(252,249,244,0)_68%)]"
          />

          {hero?.poster && (
            <motion.picture
              aria-hidden={show3DStage && modelReady ? true : undefined}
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
              className={`relative z-10 flex h-[48svh] max-h-[430px] w-full items-end justify-center transition-opacity duration-500 sm:h-[52svh] sm:max-h-[490px] lg:h-full lg:max-h-[82svh] lg:items-center ${
                show3DStage && modelReady ? 'pointer-events-none opacity-0' : 'opacity-100'
              }`}
            >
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
                className="h-full w-auto max-w-full select-none object-contain object-bottom lg:object-center"
              />
            </motion.picture>
          )}

          {show3DStage && hero?.model3d && (
            <div
              className={`absolute inset-0 z-20 transition-opacity duration-700 ${
                modelReady ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            >
              <YoginiModelStage
                config={hero.model3d}
                isMotionPaused={isMotionPaused}
                onReady={handleModelReady}
                onError={handleModelError}
              />
            </div>
          )}
        </motion.div>

        {/* Minimal editorial title block with staggered reveal */}
        <motion.div
          style={{ y: textY }}
          className="order-2 mt-4 flex w-full max-w-lg flex-col items-center text-center lg:order-1 lg:mt-0 lg:items-start lg:text-left"
        >
          <motion.p
            lang="sa"
            initial={isMotionPaused ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: isMotionPaused ? 0 : 0.7, delay: 0.08, ease: EDITORIAL_EASE }}
            className="font-devanagari text-sm font-medium tracking-[0.05em] text-samatva-gold-ink sm:text-[0.95rem]"
          >
            समत्वं योग उच्यते
          </motion.p>

          <motion.div
            aria-hidden="true"
            initial={isMotionPaused ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: isMotionPaused ? 0 : 0.85, delay: 0.16, ease: EDITORIAL_EASE }}
            className="mt-3 h-px w-12 origin-center bg-samatva-gold/85 lg:origin-left"
          />

          <motion.h1
            initial={isMotionPaused ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: isMotionPaused ? 0 : 0.85, delay: 0.2, ease: EDITORIAL_EASE }}
            className="mt-3 font-serif text-[clamp(2.7rem,5.4vw,4.9rem)] font-medium leading-[0.96] tracking-[-0.02em] text-samatva-ink sm:mt-4"
          >
            Samatva Yoga
          </motion.h1>

          <motion.p
            initial={isMotionPaused ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: isMotionPaused ? 0 : 0.75, delay: 0.32, ease: EDITORIAL_EASE }}
            className="mt-3 max-w-[34ch] text-[0.9375rem] leading-[1.62] text-samatva-muted sm:mt-4 sm:text-base"
          >
            Real breath, steady alignment, and quiet presence — moving step by step as you scroll.
          </motion.p>

          <motion.button
            type="button"
            onClick={onBeginScroll}
            initial={isMotionPaused ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: hasInteracted ? 0.8 : 1, y: 0 }}
            transition={{ duration: isMotionPaused ? 0 : 0.7, delay: 0.44, ease: EDITORIAL_EASE }}
            whileHover={isMotionPaused ? undefined : { y: 2 }}
            className="group mt-6 inline-flex min-h-[44px] items-center gap-3 text-xs font-medium tracking-[0.06em] text-samatva-burgundy transition-colors hover:text-samatva-burgundy-deep sm:mt-8"
            aria-label="Scroll to begin the yoga practice"
          >
            <span>Scroll to begin</span>
            <span className="relative flex h-8 w-px bg-samatva-linen" aria-hidden="true">
              <span className="samatva-breathe-line absolute inset-x-0 top-0 h-5 bg-samatva-burgundy/85" />
            </span>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
