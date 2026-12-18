import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { TiltCard3D } from '../three/TiltCard3D';
import { MaskedMediaReveal, StaggeredTextReveal } from './CinematicPrimitives';

/**
 * A full-screen scroll story for the original practice photography. Each pose
 * gets its own moment instead of being presented as a selectable card grid.
 */
export function HorizontalScrollGallery() {
  const { isMotionPaused } = useMotionPreferences();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <div ref={containerRef} className="space-y-10 py-2 sm:space-y-14">
      <motion.div style={isMotionPaused ? undefined : { y: titleY }} className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
          Scroll Storytelling · Original Practice Moments
        </p>
        <StaggeredTextReveal inView>
          <h3 className="mt-1 font-serif text-2xl font-semibold text-indigo-deep sm:text-3xl">
            Stillness, Breath & Form in Depth
          </h3>
        </StaggeredTextReveal>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          Scroll slowly to move through each posture, one frame at a time.
        </p>
      </motion.div>

      <div className="space-y-10 sm:space-y-16">
        {MEDIA_ASSETS.gallery.map((photo, index) => (
            <section
              key={photo.id}
              className="scroll-mt-24 flex min-h-[min(760px,calc(100vh-7rem))] items-center justify-center"
            >
              <MaskedMediaReveal delay={0.05} className="w-full">
                <TiltCard3D
                  ambientFloat={!isMotionPaused}
                  className="group mx-auto w-full max-w-6xl [transform-style:preserve-3d]"
                >
                  <motion.div
                    animate={
                      isMotionPaused
                        ? undefined
                        : { rotateX: [0, 4, -4, 0], rotateY: [-5, 7, -7, -5] }
                    }
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative aspect-[4/3] overflow-hidden [transform-style:preserve-3d] sm:aspect-[16/10]"
                  >
                    <div className="absolute inset-0 [transform:translateZ(1px)]">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(255,255,255,0.28),transparent_28%)] mix-blend-screen" />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-indigo-deep/85 via-indigo-deep/15 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5 text-ivory sm:p-7">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.21em] text-terracotta">
                          {String(index + 1).padStart(2, '0')} · {photo.posture}
                        </p>
                        <p className="mt-1 max-w-lg text-sm leading-relaxed text-ivory/95 sm:text-base">
                          {photo.caption}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </TiltCard3D>
              </MaskedMediaReveal>
            </section>
          ))}
      </div>
    </div>
  );
}
