import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { INSTRUCTOR, MEDIA_ASSETS } from '../../data/samatvaData';
import { PortraitFrame3D } from '../three/PortraitFrame3D';
import { CinematicMediaBackdrop } from '../cinematic/CinematicMediaBackdrop';
import {
  MagneticElement,
  MaskedMediaReveal,
  ScrollDepthReveal,
  StaggeredTextReveal,
} from '../cinematic/CinematicPrimitives';

export function InstructorSection({ showMoreLink = true }: { showMoreLink?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-16 lg:py-24 bg-[#EFE8DA]/75 border-b border-sage-soft/30"
    >
      <CinematicMediaBackdrop
        targetRef={sectionRef}
        imageSrc={MEDIA_ASSETS.founderPortrait.src}
        imageAlt={MEDIA_ASSETS.founderPortrait.alt}
        tone="warm"
        zoomDirection="in"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <MaskedMediaReveal className="lg:col-span-5">
            <PortraitFrame3D
              src={MEDIA_ASSETS.founderPortrait.src}
              alt={MEDIA_ASSETS.founderPortrait.alt}
              caption={MEDIA_ASSETS.founderPortrait.caption}
            />
          </MaskedMediaReveal>

          <ScrollDepthReveal className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
                Meet the Instructor
              </p>
              <StaggeredTextReveal inView>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-indigo-deep mt-1">
                  {INSTRUCTOR.name}
                </h2>
              </StaggeredTextReveal>
              <p className="text-sm sm:text-base font-medium text-terracotta mt-1">
                {INSTRUCTOR.role}
              </p>
            </div>

            <div className="rounded-2xl bg-white/90 backdrop-blur-sm border border-sage-soft/45 p-5 flex items-start gap-4 shadow-sm">
              <div className="w-11 h-11 rounded-full bg-indigo-deep text-ivory flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-indigo-deep">
                  {INSTRUCTOR.degree}
                </h3>
                <p className="text-xs sm:text-sm text-ink/80 mt-0.5">
                  {INSTRUCTOR.institution} ·{' '}
                  <span className="font-semibold text-terracotta">{INSTRUCTOR.degreeStatus}</span>
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base text-ink/85 leading-relaxed">{INSTRUCTOR.bio}</p>

            <div className="space-y-2.5">
              <p className="text-xs uppercase tracking-[0.18em] text-indigo-deep font-semibold">
                Academic Training Listed in the Brochure
              </p>
              <div className="flex flex-wrap gap-2">
                {INSTRUCTOR.academicTraining.map((item) => (
                  <span
                    key={item.label}
                    className="rounded-full bg-white/85 border border-sage-soft/45 px-3.5 py-1.5 text-xs text-indigo-deep"
                  >
                    <strong className="font-semibold">{item.label}</strong>{' '}
                    <span className="text-ink/60">· {item.note}</span>
                  </span>
                ))}
              </div>
            </div>

            {showMoreLink && (
              <div className="pt-2">
                <MagneticElement>
                  <Link
                    to="/instructor"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-deep hover:text-terracotta transition"
                  >
                    <span>Read teaching approach & full profile</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </MagneticElement>
              </div>
            )}
          </ScrollDepthReveal>
        </div>
      </div>
    </section>
  );
}
