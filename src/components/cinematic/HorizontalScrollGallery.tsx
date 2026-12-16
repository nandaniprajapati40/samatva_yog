import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MEDIA_ASSETS } from '../../data/samatvaData';
import { useMotionPreferences } from '../../context/MotionContext';
import { TiltCard3D } from '../three/TiltCard3D';
import { MaskedMediaReveal, StaggeredTextReveal } from './CinematicPrimitives';

/**
 * Scroll-linked horizontal parallax photo gallery showcasing the user's original
 * practice photography in alternating 3D depth lanes without distorting proportions.
 */
export function HorizontalScrollGallery() {
  const { isMotionPaused } = useMotionPreferences();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const laneOneX = useTransform(scrollYProgress, [0, 1], ['3%', '-10%']);
  const laneTwoX = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  const topRow = MEDIA_ASSETS.gallery.slice(0, 3);
  const bottomRow = MEDIA_ASSETS.gallery.slice(3, 6);

  return (
    <div ref={containerRef} className="space-y-8 overflow-hidden py-2">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Scroll Storytelling · Original Practice Moments
          </p>
          <StaggeredTextReveal inView>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-indigo-deep mt-1">
              Stillness, Breath & Form in Depth
            </h3>
          </StaggeredTextReveal>
        </div>
        <p className="text-xs text-ink/70">
          Parallax drift follows scroll · Hover any frame for 3D perspective
        </p>
      </div>

      {/* Lane 1: Drifts gently left on scroll */}
      <motion.div
        style={isMotionPaused ? undefined : { x: laneOneX }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {topRow.map((photo, idx) => (
          <MaskedMediaReveal key={photo.id} delay={idx * 0.06}>
            <TiltCard3D className="group rounded-3xl bg-white/85 border border-sage-soft/40 p-3 shadow-soft">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-indigo-deep/10">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-indigo-deep/85 via-indigo-deep/25 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 text-ivory">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-terracotta font-semibold">
                    {photo.posture}
                  </p>
                  <p className="text-xs text-ivory/90 mt-0.5 leading-snug">{photo.caption}</p>
                </div>
              </div>
            </TiltCard3D>
          </MaskedMediaReveal>
        ))}
      </motion.div>

      {/* Lane 2: Counter-drifts gently right on scroll */}
      <motion.div
        style={isMotionPaused ? undefined : { x: laneTwoX }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {bottomRow.map((photo, idx) => (
          <MaskedMediaReveal key={photo.id} delay={idx * 0.06}>
            <TiltCard3D className="group rounded-3xl bg-white/85 border border-sage-soft/40 p-3 shadow-soft">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-indigo-deep/10">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-indigo-deep/85 via-indigo-deep/25 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 text-ivory">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-terracotta font-semibold">
                    {photo.posture}
                  </p>
                  <p className="text-xs text-ivory/90 mt-0.5 leading-snug">{photo.caption}</p>
                </div>
              </div>
            </TiltCard3D>
          </MaskedMediaReveal>
        ))}
      </motion.div>
    </div>
  );
}
