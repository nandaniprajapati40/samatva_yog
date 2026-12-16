import { Link } from 'react-router-dom';
import { TimezoneSchedule } from '../components/booking/TimezoneSchedule';
import { ONLINE_CHECKLIST } from '../data/samatvaData';

export function SchedulePricingPage() {
  return (
    <div className="bg-ivory">
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            India + International · Draft Planning Preview
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            Schedule & Pricing
          </h1>
          <p className="text-base text-ink/80 max-w-2xl">
            IST morning slots automatically converted to your local timezone alongside draft fee references pending final founder confirmation.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <TimezoneSchedule showPricing />

        <div className="rounded-3xl bg-white/85 border border-sage-soft/45 p-7 sm:p-9 space-y-5">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-indigo-deep">
            Online Session Essentials (Google Meet)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {ONLINE_CHECKLIST.map((item) => (
              <div key={item.label} className="rounded-2xl bg-ivory/75 border border-sage-soft/35 p-4">
                <p className="font-semibold text-sm text-indigo-deep">{item.label}</p>
                <p className="text-xs text-ink/75 mt-1">{item.detail}</p>
              </div>
            ))}
          </div>
          <div className="pt-2">
            <Link
              to="/book"
              className="inline-flex items-center rounded-full bg-terracotta px-6 py-3 text-sm font-semibold text-ivory hover:bg-terracotta/90 transition"
            >
              Proceed to Booking Preview
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
