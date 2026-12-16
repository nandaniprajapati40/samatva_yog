import { Link } from 'react-router-dom';
import { SattvicLivingSection } from '../components/sections/SattvicLivingSection';

export function SattvicLivingPage() {
  return (
    <div>
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Beyond the Mat · Everyday Habits
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            Sattvic Living, Beyond the Mat
          </h1>
          <p className="text-base text-ink/80 max-w-2xl">
            Practical, non-judgmental routines across Dinacharya, mindful food, rest, movement, and emotional steadiness.
          </p>
          <Link
            to="/book?mode=personal"
            className="inline-flex items-center rounded-full bg-indigo-deep px-6 py-3 text-xs font-semibold text-ivory hover:bg-terracotta transition"
          >
            Enquire About Lifestyle Guidance
          </Link>
        </div>
      </section>

      <SattvicLivingSection />
    </div>
  );
}
