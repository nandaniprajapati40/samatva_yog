import { ProgrammesSection } from '../components/sections/ProgrammesSection';
import { HowToBeginSection } from '../components/sections/HowToBeginSection';

export function ProgrammesPage() {
  return (
    <div>
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Pillar One · Primary Offerings
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            Yoga Programmes
          </h1>
          <p className="text-base text-ink/80 max-w-2xl">
            Online group batches and personalized one-to-one sessions via Google Meet—combining Asana, Pranayama, Mudra, Bandha, and Meditation.
          </p>
        </div>
      </section>

      <ProgrammesSection showFullGallery />
      <HowToBeginSection />
    </div>
  );
}
