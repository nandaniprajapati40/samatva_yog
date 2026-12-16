import { useRef } from 'react';
import { Check, Leaf, Moon, Heart, Utensils, Sun, Footprints } from 'lucide-react';
import { MEDIA_ASSETS, SATTVIC_APPROACH, SATTVIC_HABITS } from '../../data/samatvaData';
import { TiltCard3D } from '../three/TiltCard3D';
import { CinematicMediaBackdrop } from '../cinematic/CinematicMediaBackdrop';
import {
  MaskedMediaReveal,
  ScrollDepthReveal,
  StaggeredTextReveal,
} from '../cinematic/CinematicPrimitives';

const HABIT_ICONS = [Sun, Utensils, Footprints, Moon, Heart, Leaf];

export function SattvicLivingSection() {
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-16 lg:py-24 bg-[#EFE8DA]/70 border-b border-sage-soft/30"
    >
      <CinematicMediaBackdrop
        targetRef={sectionRef}
        imageSrc={MEDIA_ASSETS.gallery[3].src}
        imageAlt={MEDIA_ASSETS.gallery[3].alt}
        tone="warm"
        zoomDirection="out"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Pillar Two · Signature Philosophy
          </p>
          <StaggeredTextReveal inView>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-indigo-deep mt-1">
              Sattvic Living, Beyond the Mat
            </h2>
          </StaggeredTextReveal>
          <p className="text-sm sm:text-base text-ink/80 mt-2">
            Everyday habits across sleep, food, rhythm, and emotional steadiness—guided gently without rigid rules.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {SATTVIC_HABITS.map((habit, index) => {
              const Icon = HABIT_ICONS[index] ?? Leaf;
              return (
                <ScrollDepthReveal key={habit.title} delay={index * 0.05}>
                  <TiltCard3D className="rounded-3xl bg-white/85 backdrop-blur-sm border border-sage-soft/40 p-6 shadow-soft flex flex-col gap-3">
                    <div className="w-10 h-10 rounded-full bg-sage-soft/25 flex items-center justify-center text-indigo-deep">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-indigo-deep">
                        {habit.title}
                      </h3>
                      <p className="text-xs font-medium text-terracotta mt-0.5">{habit.subtitle}</p>
                    </div>
                    <p className="text-xs text-ink/75 leading-relaxed">{habit.detail}</p>
                  </TiltCard3D>
                </ScrollDepthReveal>
              );
            })}
          </div>

          <MaskedMediaReveal className="lg:col-span-4">
            <div className="h-full rounded-3xl bg-indigo-deep text-ivory p-7 sm:p-8 shadow-soft flex flex-col justify-between">
              <div className="space-y-5">
                <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
                  Our Approach
                </p>
                <h3 className="font-serif text-2xl font-semibold text-ivory">
                  Balance without perfectionism
                </h3>
                <ul className="space-y-3.5 text-sm text-ivory/85">
                  {SATTVIC_APPROACH.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 rounded-2xl bg-terracotta/20 border border-terracotta/40 px-4 py-3 text-xs text-ivory/90">
                Standalone format, session length, and fees: Draft / TBC pending founder confirmation.
              </div>
            </div>
          </MaskedMediaReveal>
        </div>
      </div>
    </section>
  );
}
