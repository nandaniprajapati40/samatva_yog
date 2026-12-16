import { ContactCtaSection } from '../components/sections/ContactCtaSection';
import { BRAND } from '../data/samatvaData';

export function ContactPage() {
  return (
    <div className="bg-ivory">
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            India & International · Online Studio
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            Contact Samatva Yoga
          </h1>
          <p className="text-base text-ink/80 max-w-2xl">
            Have questions about beginner batches, timezone fit, or condition-specific suitability? Send a note below.
          </p>
          <p className="text-xs text-ink/65">
            Direct email (placeholder pending founder confirmation): {BRAND.contactPlaceholder.email}
          </p>
        </div>
      </section>

      <ContactCtaSection />
    </div>
  );
}
