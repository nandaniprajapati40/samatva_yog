import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck } from 'lucide-react';
import { PERSONAL_STEPS } from '../../data/samatvaData';
import { detectVisitorTimezone, getTimeZoneOptions } from '../../utils/timezone';
import { generatePreviewBookingId } from '../../utils/bookingRules';

export interface PersonalIntakePrefill {
  fullName?: string;
  email?: string;
  timeZone?: string;
  conditionNote?: string;
}

export function PersonalIntakeFlow({
  initialConditionNote = '',
  initialProfile,
}: {
  initialConditionNote?: string;
  initialProfile?: PersonalIntakePrefill;
}) {
  const [fullName, setFullName] = useState(initialProfile?.fullName ?? '');
  const [email, setEmail] = useState(initialProfile?.email ?? '');
  const [timeZone, setTimeZone] = useState(
    () => initialProfile?.timeZone || detectVisitorTimezone()
  );
  const [preferredWindow, setPreferredWindow] = useState('Morning (4:00–7:00 AM IST)');
  const [goalsContext, setGoalsContext] = useState(
    initialProfile?.conditionNote ?? initialConditionNote
  );
  const [healthConsentAccepted, setHealthConsentAccepted] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialProfile?.fullName) setFullName(initialProfile.fullName);
    if (initialProfile?.email) setEmail(initialProfile.email);
    if (initialProfile?.timeZone) setTimeZone(initialProfile.timeZone);
    const note = initialProfile?.conditionNote ?? initialConditionNote;
    if (note) setGoalsContext(note);
  }, [initialConditionNote, initialProfile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !goalsContext.trim()) {
      setError('Please complete your name, email, and goals/health context.');
      return;
    }
    if (!healthConsentAccepted) {
      setError('Please accept the Health Consent before submitting your intake.');
      return;
    }
    setSubmittedRef(generatePreviewBookingId('ENQ'));
  };

  return (
    <div className="rounded-3xl bg-white/90 border border-sage-soft/45 p-6 sm:p-8 shadow-soft space-y-6">
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
          Journey 2 · Personal Sessions & Suitability Review (6-Step Flow)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {PERSONAL_STEPS.map((label, idx) => {
            const isActiveOrDone = submittedRef ? idx <= 1 : idx === 0;
            return (
              <div
                key={label}
                className={`rounded-xl px-2.5 py-2 text-[11px] font-medium border ${
                  isActiveOrDone
                    ? 'bg-indigo-deep text-ivory border-indigo-deep'
                    : 'bg-ivory/70 text-ink/70 border-sage-soft/35'
                }`}
              >
                <span className="font-bold mr-1">{idx + 1}.</span>
                {label}
              </div>
            );
          })}
        </div>
      </div>

      {!submittedRef ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="personal-name" className="block text-xs font-semibold text-indigo-deep mb-1.5">
                Full Name
              </label>
              <input
                id="personal-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-sage-soft/55 bg-ivory/70 px-3.5 py-2.5 text-sm text-indigo-deep"
              />
            </div>

            <div>
              <label htmlFor="personal-email" className="block text-xs font-semibold text-indigo-deep mb-1.5">
                Email Address
              </label>
              <input
                id="personal-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-sage-soft/55 bg-ivory/70 px-3.5 py-2.5 text-sm text-indigo-deep"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="personal-tz" className="block text-xs font-semibold text-indigo-deep mb-1.5">
                Your Time Zone
              </label>
              <select
                id="personal-tz"
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
                className="w-full rounded-xl border border-sage-soft/55 bg-ivory/70 px-3.5 py-2.5 text-sm text-indigo-deep"
              >
                {getTimeZoneOptions(timeZone).map((tz) => (
                  <option key={tz.zone} value={tz.zone}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="personal-window" className="block text-xs font-semibold text-indigo-deep mb-1.5">
                Preferred Practice Window
              </label>
              <select
                id="personal-window"
                value={preferredWindow}
                onChange={(e) => setPreferredWindow(e.target.value)}
                className="w-full rounded-xl border border-sage-soft/55 bg-ivory/70 px-3.5 py-2.5 text-sm text-indigo-deep"
              >
                <option value="Morning (4:00–7:00 AM IST)">Morning (4:00–7:00 AM IST)</option>
                <option value="Mid-day / Custom 1-to-1 proposal">Mid-day / Custom 1-to-1 proposal</option>
                <option value="Evening (TBC)">Evening (To be confirmed)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="personal-context" className="block text-xs font-semibold text-indigo-deep mb-1.5">
              Goals & Health Context (Suitability Screening)
            </label>
            <textarea
              id="personal-context"
              rows={4}
              value={goalsContext}
              onChange={(e) => setGoalsContext(e.target.value)}
              placeholder="Share your experience level, intentions, and any physical limits, injuries, or medical conditions..."
              className="w-full rounded-xl border border-sage-soft/55 bg-ivory/70 px-3.5 py-2.5 text-sm text-indigo-deep"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs sm:text-sm text-indigo-deep cursor-pointer">
            <input
              type="checkbox"
              checked={healthConsentAccepted}
              onChange={(e) => setHealthConsentAccepted(e.target.checked)}
              className="mt-1 rounded border-sage-soft text-terracotta focus:ring-terracotta"
            />
            <span>
              I accept the{' '}
              <Link to="/legal/health-consent" className="underline text-terracotta">
                Health Consent
              </Link>{' '}
              and understand Mahak Chaudhary reviews every condition-specific enquiry before proposing a plan or fee.
            </span>
          </label>

          {error && (
            <p role="alert" className="text-xs font-semibold text-terracotta">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-3 text-sm font-semibold text-ivory hover:bg-terracotta/90 transition"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Submit Suitability Intake</span>
          </button>
        </form>
      ) : (
        <div className="rounded-2xl bg-indigo-deep text-ivory p-6 sm:p-7 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-terracotta shrink-0 mt-0.5" />
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-terracotta font-semibold">
                Reference: {submittedRef}
              </p>
              <h4 className="font-serif text-2xl font-semibold text-ivory mt-0.5">
                Suitability Review Pending
              </h4>
              <p className="text-sm text-ivory/85 mt-1.5">
                Thank you, {fullName}. No instant auto-accept or charge occurs here: Mahak Chaudhary reviews your suitability first, then proposes a personalised plan, slot ({preferredWindow}), and fee before you decide to accept and pay.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSubmittedRef(null)}
            className="rounded-full bg-ivory px-5 py-2 text-xs font-semibold text-indigo-deep hover:bg-terracotta hover:text-ivory transition"
          >
            Submit Another Enquiry
          </button>
        </div>
      )}
    </div>
  );
}
