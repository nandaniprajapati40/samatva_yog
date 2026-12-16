import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Laptop, Wifi, Home as HomeIcon, Layers, Droplets, ArrowRight } from 'lucide-react';
import { GROUP_STEPS, ONLINE_CHECKLIST, PERSONAL_STEPS } from '../../data/samatvaData';

const CHECKLIST_ICONS = [Laptop, Wifi, HomeIcon, Layers, Droplets];

export function HowToBeginSection() {
  const [journey, setJourney] = useState<'group' | 'personal'>('group');
  const activeSteps = journey === 'group' ? GROUP_STEPS : PERSONAL_STEPS;

  return (
    <section className="py-16 lg:py-24 bg-ivory border-b border-sage-soft/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
              How to Begin
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-indigo-deep">
              Two Clear Ways to Book Your Practice
            </h2>
            <p className="text-sm sm:text-base text-ink/80">
              Whether joining a morning batch or requesting a one-to-one suitability review, every step is transparent.
            </p>
          </div>

          <div className="inline-flex rounded-full bg-white/90 border border-sage-soft/45 p-1">
            <button
              type="button"
              onClick={() => setJourney('group')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                journey === 'group'
                  ? 'bg-indigo-deep text-ivory'
                  : 'text-indigo-deep hover:text-terracotta'
              }`}
            >
              Group Classes
            </button>
            <button
              type="button"
              onClick={() => setJourney('personal')}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                journey === 'personal'
                  ? 'bg-indigo-deep text-ivory'
                  : 'text-indigo-deep hover:text-terracotta'
              }`}
            >
              Personal Sessions
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {activeSteps.map((label, idx) => (
            <div
              key={label}
              className="rounded-2xl bg-white/85 border border-sage-soft/40 p-5 flex flex-col justify-between gap-3 shadow-sm"
            >
              <span className="w-8 h-8 rounded-full bg-terracotta/15 text-terracotta text-xs font-bold flex items-center justify-center">
                0{idx + 1}
              </span>
              <p className="text-sm font-semibold text-indigo-deep leading-snug">{label}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-white/85 border border-sage-soft/45 p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-terracotta font-semibold">
              The Online Class Experience · Google Meet
            </p>
            <h3 className="font-serif text-2xl font-semibold text-indigo-deep">
              What You Will Need From Home
            </h3>
            <div className="flex flex-wrap gap-3 pt-1">
              {ONLINE_CHECKLIST.map((item, idx) => {
                const Icon = CHECKLIST_ICONS[idx] ?? Layers;
                return (
                  <div
                    key={item.label}
                    className="inline-flex items-center gap-2 rounded-full bg-ivory border border-sage-soft/45 px-4 py-2 text-xs text-indigo-deep"
                    title={item.detail}
                  >
                    <Icon className="w-3.5 h-3.5 text-terracotta" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <Link
            to={journey === 'group' ? '/book?mode=group' : '/book?mode=personal'}
            className="shrink-0 inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-3.5 text-sm font-semibold text-ivory shadow-sm hover:bg-terracotta/90 transition"
          >
            <span>{journey === 'group' ? 'Start Group Booking' : 'Send Personal Intake'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
