import { Link } from 'react-router-dom';
import { BRAND, LEGAL_POLICIES } from '../../data/samatvaData';

export function Footer() {
  return (
    <footer className="bg-indigo-deep text-ivory/90 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <p className="font-devanagari text-terracotta text-base">{BRAND.shloka}</p>
            <h2 className="font-serif text-2xl font-semibold text-ivory">{BRAND.name}</h2>
            <p className="text-sm text-ivory/80 leading-relaxed">{BRAND.brandLine}</p>
            <p className="text-xs text-ivory/65">{BRAND.shlokaSource}</p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold mb-4">
              Explore
            </p>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/about" className="hover:text-ivory transition">
                  About Samatva
                </Link>
              </li>
              <li>
                <Link to="/instructor" className="hover:text-ivory transition">
                  Meet the Instructor
                </Link>
              </li>
              <li>
                <Link to="/programmes" className="hover:text-ivory transition">
                  Yoga Programmes
                </Link>
              </li>
              <li>
                <Link to="/sattvic-living" className="hover:text-ivory transition">
                  Sattvic Living
                </Link>
              </li>
              <li>
                <Link to="/integrative-wellness" className="hover:text-ivory transition">
                  Integrative Wellness
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold mb-4">
              Practice & Learning
            </p>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/schedule-pricing" className="hover:text-ivory transition">
                  Schedule & Pricing (Draft)
                </Link>
              </li>
              <li>
                <Link to="/workshops" className="hover:text-ivory transition">
                  Workshops / Events
                </Link>
              </li>
              <li>
                <Link to="/knowledge-centre" className="hover:text-ivory transition">
                  Knowledge Centre / Blog
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-ivory transition">
                  Book a Session
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-ivory transition">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
              Online Studio
            </p>
            <p className="text-sm text-ivory/80">{BRAND.contactPlaceholder.location}</p>
            <p className="text-xs text-ivory/70">
              Email (placeholder): {BRAND.contactPlaceholder.email}
            </p>
            <p className="text-xs text-ivory/65">{BRAND.contactPlaceholder.whatsappLabel}</p>
            <div className="pt-2">
              <Link
                to="/book"
                className="inline-flex items-center rounded-full bg-terracotta px-4 py-2 text-xs font-semibold text-ivory hover:bg-terracotta/90 transition"
              >
                Begin Suitability or Batch Booking
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/15 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ivory/80">
            {LEGAL_POLICIES.map((policy) => (
              <Link
                key={policy.slug}
                to={`/legal/${policy.slug}`}
                className="hover:text-ivory underline underline-offset-4 decoration-white/30"
              >
                {policy.title === 'Terms of Use' ? 'Terms' : policy.title === 'Cancellation & Refund Policy' ? 'Cancellation & Refund' : policy.title === 'Health Consent & Screening' ? 'Health Consent' : policy.title}
              </Link>
            ))}
          </div>

          <p className="text-xs text-ivory/65">
            Yoga and lifestyle guidance do not replace medical diagnosis or treatment.
          </p>
        </div>
      </div>
    </footer>
  );
}
