import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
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
  const [selectedPhotoId, setSelectedPhotoId] = useState(MEDIA_ASSETS.gallery[0].id);
  const [rotation, setRotation] = useState({ x: -4, y: 8 });
  const dragStart = useRef<{ x: number; y: number; rotationX: number; rotationY: number } | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const laneOneX = useTransform(scrollYProgress, [0, 1], ['3%', '-10%']);
  const laneTwoX = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  const topRow = MEDIA_ASSETS.gallery.slice(0, 3);
  const bottomRow = MEDIA_ASSETS.gallery.slice(3, 6);
  const selectedPhoto =
    MEDIA_ASSETS.gallery.find((photo) => photo.id === selectedPhotoId) ?? MEDIA_ASSETS.gallery[0];

  const selectPhoto = (photoId: string) => {
    setSelectedPhotoId(photoId);
    setRotation({ x: -4, y: 8 });
  };

  const beginDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isMotionPaused) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = {
      x: event.clientX,
      y: event.clientY,
      rotationX: rotation.x,
      rotationY: rotation.y,
    };
  };

  const rotatePhoto = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current || isMotionPaused) return;
    const nextY = dragStart.current.rotationY + (event.clientX - dragStart.current.x) * 0.22;
    const nextX = dragStart.current.rotationX - (event.clientY - dragStart.current.y) * 0.18;
    setRotation({
      x: Math.max(-28, Math.min(28, nextX)),
      y: Math.max(-34, Math.min(34, nextY)),
    });
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragStart.current = null;
  };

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
          Select a pose · Drag the featured frame to rotate in 3D
        </p>
      </div>

      <div className="rounded-3xl border border-sage-soft/45 bg-white/70 p-4 sm:p-6 shadow-soft">
        <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="[perspective:1200px]">
            <div
              role="img"
              aria-label={`${selectedPhoto.alt}. Interactive 3D photo frame.`}
              onPointerDown={beginDrag}
              onPointerMove={rotatePhoto}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className={`relative aspect-[16/10] touch-none select-none [transform-style:preserve-3d] ${
                isMotionPaused ? '' : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              <div
                className="absolute inset-2 rounded-[1.8rem] bg-indigo-deep/25 blur-2xl [transform:translateZ(-38px)]"
                aria-hidden="true"
              />
              <div
                className="relative h-full overflow-hidden rounded-[1.7rem] border-[10px] border-ivory bg-indigo-deep shadow-2xl transition-transform duration-100 [transform-style:preserve-3d]"
                style={
                  isMotionPaused
                    ? undefined
                    : { transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }
                }
              >
                <div
                  className="absolute inset-0 bg-cover bg-center [transform:translateZ(14px)]"
                  style={{ backgroundImage: `url("${selectedPhoto.src}")` }}
                  aria-hidden="true"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-indigo-deep/90 via-indigo-deep/20 to-transparent [transform:translateZ(26px)]" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 text-ivory [transform:translateZ(32px)]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-terracotta">
                    {selectedPhoto.posture}
                  </p>
                  <p className="mt-1 text-sm text-ivory/95">{selectedPhoto.caption}</p>
                </div>
                <div
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,0.38),transparent_28%)] mix-blend-screen [transform:translateZ(35px)]"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:pr-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">Interactive photo study</p>
            <h4 className="font-serif text-2xl font-semibold text-indigo-deep sm:text-3xl">Move through the posture</h4>
            <p className="text-sm leading-relaxed text-ink/75">
              Pick any practice image below, then drag this frame left, right, up or down to explore it with depth.
            </p>
            <button
              type="button"
              onClick={() => setRotation({ x: -4, y: 8 })}
              disabled={isMotionPaused}
              className="inline-flex items-center gap-2 rounded-full border border-sage-soft/60 bg-ivory px-4 py-2 text-xs font-semibold text-indigo-deep transition hover:border-terracotta disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset view
            </button>
          </div>
        </div>
      </div>

      {/* Lane 1: Drifts gently left on scroll */}
      <motion.div
        style={isMotionPaused ? undefined : { x: laneOneX }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {topRow.map((photo, idx) => (
          <MaskedMediaReveal key={photo.id} delay={idx * 0.06}>
            <button
              type="button"
              aria-pressed={selectedPhoto.id === photo.id}
              onClick={() => selectPhoto(photo.id)}
              className="block h-full w-full text-left"
            >
            <TiltCard3D className={`group rounded-3xl bg-white/85 border p-3 shadow-soft transition-colors ${
              selectedPhoto.id === photo.id ? 'border-terracotta ring-1 ring-terracotta/40' : 'border-sage-soft/40'
            }`}>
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
            </button>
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
            <button
              type="button"
              aria-pressed={selectedPhoto.id === photo.id}
              onClick={() => selectPhoto(photo.id)}
              className="block h-full w-full text-left"
            >
            <TiltCard3D className={`group rounded-3xl bg-white/85 border p-3 shadow-soft transition-colors ${
              selectedPhoto.id === photo.id ? 'border-terracotta ring-1 ring-terracotta/40' : 'border-sage-soft/40'
            }`}>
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
            </button>
          </MaskedMediaReveal>
        ))}
      </motion.div>
    </div>
  );
}
