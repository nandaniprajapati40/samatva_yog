import { IntegrativeWellnessSection } from '../components/sections/IntegrativeWellnessSection';

export function IntegrativeWellnessPage() {
  return (
    <div>
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Pillar Three · Transparent Boundaries
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            Integrative Wellness & Traditional Self-Care
          </h1>
          <p className="text-base text-ink/80 max-w-2xl">
            Educational guidance within Mahak Chaudhary’s confirmed scope—never replacing medical diagnosis, treatment, or qualified clinical specialists.
          </p>
        </div>
      </section>

      <IntegrativeWellnessSection />
    </div>
  );
}
