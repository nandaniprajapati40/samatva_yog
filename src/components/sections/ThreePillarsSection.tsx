import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, HeartHandshake, Leaf, Sparkles } from 'lucide-react';
import { MEDIA_ASSETS, PILLARS } from '../../data/samatvaData';
import { TiltCard3D } from '../three/TiltCard3D';
import { CinematicMediaBackdrop } from '../cinematic/CinematicMediaBackdrop';
import {
  FloatingMediaLayer,
  MagneticElement,
  ScrollDepthReveal,
  StaggeredTextReveal,
} from '../cinematic/CinematicPrimitives';

export function ThreePillarsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const primary = PILLARS[0];
  const secondary = PILLARS.slice(1);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-16 lg:py-24 bg-[#EFE8DA]/65 border-b border-sage-soft/30"
    >
      <CinematicMediaBackdrop
        targetRef={sectionRef}
        imageSrc={MEDIA_ASSETS.gallery[4].src}
        imageAlt={MEDIA_ASSETS.gallery[4].alt}
        tone="warm"
        zoomDirection="in"
      />

      <div className="pointer-events-none hidden lg:block absolute -right-4 top-12 w-32 aspect-[3/4] opacity-25">
        <FloatingMediaLayer
          src={MEDIA_ASSETS.gallery[3].src}
          alt={MEDIA_ASSETS.gallery[3].alt}
          depthFactor={20}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Three Pillars, One Journey
          </p>
          <StaggeredTextReveal inView>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-indigo-deep mt-1">
              Yoga stays first. The other two deepen it, never overshadow it.
            </h2>
          </StaggeredTextReveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <ScrollDepthReveal className="lg:col-span-6">
            <TiltCard3D className="rounded-3xl bg-indigo-deep text-ivory p-8 sm:p-10 shadow-soft flex flex-col justify-between">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-terracotta/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{primary.label}</span>
                </div>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-ivory">
                  {primary.title}
                </h3>
                <p className="text-base text-ivory/85 leading-relaxed">{primary.description}</p>
              </div>

              <div className="pt-8">
                <MagneticElement>
                  <Link
                    to={primary.route}
                    className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-sm font-semibold text-indigo-deep hover:bg-terracotta hover:text-ivory transition"
                  >
                    <span>Explore Yoga Sessions</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </MagneticElement>
              </div>
            </TiltCard3D>
          </ScrollDepthReveal>

          <div className="lg:col-span-6 grid grid-cols-1 gap-6">
            {secondary.map((pillar, idx) => (
              <ScrollDepthReveal key={pillar.id} delay={0.08 * (idx + 1)}>
                <TiltCard3D className="rounded-3xl bg-white/85 backdrop-blur-sm border border-sage-soft/45 p-7 shadow-soft flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-terracotta font-semibold">
                        {idx === 0 ? <Leaf className="w-4 h-4" /> : <HeartHandshake className="w-4 h-4" />}
                        {pillar.label}
                      </span>
                      <Link
                        to={pillar.route}
                        className="text-xs font-semibold text-indigo-deep hover:text-terracotta inline-flex items-center gap-1"
                      >
                        <span>Learn more</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-indigo-deep">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-ink/80 leading-relaxed">{pillar.description}</p>
                  </div>
                </TiltCard3D>
              </ScrollDepthReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
