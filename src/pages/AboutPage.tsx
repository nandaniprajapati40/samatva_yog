import { BRAND } from '../data/samatvaData';
import { PhilosophySection } from '../components/sections/PhilosophySection';
import { ThreePillarsSection } from '../components/sections/ThreePillarsSection';
import { MandalaCanvas } from '../components/three/MandalaCanvas';

export function AboutPage() {
  return (
    <div>
      <section className="relative overflow-hidden py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="pointer-events-none absolute -right-24 -top-16 w-[380px] h-[380px] opacity-35">
          <MandalaCanvas intensity="ambient" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-terracotta font-semibold">
            {BRAND.shloka} · {BRAND.shlokaSource}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            About Samatva Yoga
          </h1>
          <p className="text-base sm:text-lg text-ink/80 max-w-3xl leading-relaxed">
            {BRAND.brandLine}. {BRAND.coreIdea}
          </p>
        </div>
      </section>

      <PhilosophySection />
      <ThreePillarsSection />
    </div>
  );
}
