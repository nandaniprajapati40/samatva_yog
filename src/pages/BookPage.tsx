import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  GroupBookingFlow,
  type SwitchedPersonalProfile,
} from '../components/booking/GroupBookingFlow';
import { PersonalIntakeFlow } from '../components/booking/PersonalIntakeFlow';

export function BookPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const mode: 'group' | 'personal' =
    searchParams.get('mode') === 'personal' ? 'personal' : 'group';
  const initialLevelId = searchParams.get('level');
  const [prefillProfile, setPrefillProfile] = useState<SwitchedPersonalProfile | undefined>(
    undefined
  );

  const switchMode = (next: 'group' | 'personal') => {
    setSearchParams({ mode: next });
  };

  return (
    <div className="bg-ivory">
      <section className="py-14 lg:py-20 bg-gradient-to-b from-ivory to-[#EFE8DA] border-b border-sage-soft/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
            Two Ways to Book · Interactive Preview
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-indigo-deep">
            Book a Session
          </h1>
          <p className="text-base text-ink/80 max-w-2xl">
            Choose between Group Classes (with payment-verified confirmation) or Personal Sessions (starting with an individual suitability review).
          </p>

          <div className="inline-flex rounded-full bg-white/90 border border-sage-soft/45 p-1">
            <button
              type="button"
              onClick={() => switchMode('group')}
              className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                mode === 'group'
                  ? 'bg-indigo-deep text-ivory'
                  : 'text-indigo-deep hover:text-terracotta'
              }`}
            >
              Group Classes
            </button>
            <button
              type="button"
              onClick={() => switchMode('personal')}
              className={`rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                mode === 'personal'
                  ? 'bg-indigo-deep text-ivory'
                  : 'text-indigo-deep hover:text-terracotta'
              }`}
            >
              Personal / Suitability Enquiry
            </button>
          </div>
        </div>
      </section>

      <section className="py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {mode === 'group' ? (
          <GroupBookingFlow
            initialLevelId={initialLevelId}
            onSwitchToPersonal={(profile) => {
              setPrefillProfile(profile);
              switchMode('personal');
            }}
          />
        ) : (
          <PersonalIntakeFlow initialProfile={prefillProfile} />
        )}
      </section>
    </div>
  );
}
