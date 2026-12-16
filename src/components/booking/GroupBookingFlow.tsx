import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import {
  GROUP_STEPS,
  MORNING_SLOTS_IST,
  ONLINE_CHECKLIST,
  PRICING_REFERENCES,
  PROGRAMMES,
} from '../../data/samatvaData';
import {
  detectVisitorTimezone,
  formatIstSlotInTimezone,
  getTimeZoneOptions,
} from '../../utils/timezone';
import { evaluateGroupEligibility, generatePreviewBookingId } from '../../utils/bookingRules';

const GROUP_LEVELS = PROGRAMMES.filter((p) => p.mode === 'group');

export interface SwitchedPersonalProfile {
  fullName: string;
  email: string;
  timeZone: string;
  conditionNote: string;
}

export function GroupBookingFlow({
  initialLevelId,
  onSwitchToPersonal,
}: {
  initialLevelId?: string | null;
  onSwitchToPersonal?: (profile: SwitchedPersonalProfile) => void;
}) {
  const resolvedInitialLevel =
    GROUP_LEVELS.find((lvl) => lvl.id === initialLevelId)?.id ?? GROUP_LEVELS[0].id;
  const [levelId, setLevelId] = useState(resolvedInitialLevel);

  useEffect(() => {
    if (initialLevelId && GROUP_LEVELS.some((lvl) => lvl.id === initialLevelId)) {
      setLevelId(initialLevelId);
    }
  }, [initialLevelId]);
  const [slotId, setSlotId] = useState<string>(MORNING_SLOTS_IST[1].id);
  const [timeZone, setTimeZone] = useState<string>(() => detectVisitorTimezone());
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [hasMedicalCondition, setHasMedicalCondition] = useState(false);
  const [conditionNote, setConditionNote] = useState('');
  const [healthConsentAccepted, setHealthConsentAccepted] = useState(false);
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);
  const [step, setStep] = useState<'form' | 'screening-redirect' | 'payment' | 'confirmed'>('form');
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [formError, setFormError] = useState('');

  const selectedSlot = MORNING_SLOTS_IST.find((s) => s.id === slotId) ?? MORNING_SLOTS_IST[0];
  const convertedSlot = formatIstSlotInTimezone(
    selectedSlot.startHourIst,
    selectedSlot.endHourIst,
    timeZone
  );

  const selectedLevel = GROUP_LEVELS.find((l) => l.id === levelId) ?? GROUP_LEVELS[0];

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim() || !email.trim()) {
      setFormError('Please enter your full name and email address.');
      return;
    }

    if (hasMedicalCondition) {
      setStep('screening-redirect');
      return;
    }

    if (!healthConsentAccepted) {
      setFormError('Please review and accept the Health Consent to continue.');
      return;
    }

    setStep('payment');
  };

  const handleVerifyPayment = () => {
    const nextPaymentState = true;
    const check = evaluateGroupEligibility({
      hasMedicalCondition,
      healthConsentAccepted,
      paymentVerified: nextPaymentState,
    });
    if (!check.canConfirm) {
      setFormError(check.blockReason ?? 'Unable to verify booking.');
      return;
    }
    setPaymentVerified(true);
    setBookingId(generatePreviewBookingId('SMTV'));
    setStep('confirmed');
  };

  const resetPreview = () => {
    setStep('form');
    setPaymentVerified(false);
    setBookingId('');
    setFormError('');
  };

  return (
    <div className="rounded-3xl bg-white/90 border border-sage-soft/45 p-6 sm:p-8 shadow-soft space-y-6">
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.2em] text-terracotta font-semibold">
          Journey 1 · Group Classes (6-Step Flow)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {GROUP_STEPS.map((label, idx) => {
            const activeIdx =
              step === 'form' ? 2 : step === 'payment' ? 3 : step === 'confirmed' ? 5 : 2;
            const isActiveOrDone = idx <= activeIdx;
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

      {step === 'form' && (
        <form onSubmit={handleProceedToPayment} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="group-level" className="block text-xs font-semibold text-indigo-deep mb-1.5">
                1. Choose Level
              </label>
              <select
                id="group-level"
                value={levelId}
                onChange={(e) => setLevelId(e.target.value)}
                className="w-full rounded-xl border border-sage-soft/55 bg-ivory/70 px-3.5 py-2.5 text-sm text-indigo-deep"
              >
                {GROUP_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.title} — {lvl.subtitle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="group-tz" className="block text-xs font-semibold text-indigo-deep mb-1.5">
                Your Time Zone
              </label>
              <select
                id="group-tz"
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
          </div>

          <div>
            <p className="text-xs font-semibold text-indigo-deep mb-2">
              2. Pick Morning Batch (IST + Auto-Converted Local Time)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MORNING_SLOTS_IST.map((slot) => {
                const conv = formatIstSlotInTimezone(slot.startHourIst, slot.endHourIst, timeZone);
                const selected = slot.id === slotId;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSlotId(slot.id)}
                    className={`rounded-2xl p-4 text-left border transition ${
                      selected
                        ? 'border-terracotta bg-terracotta/10 ring-2 ring-terracotta/40'
                        : 'border-sage-soft/45 bg-ivory/60 hover:border-terracotta/60'
                    }`}
                  >
                    <p className="text-xs font-semibold text-terracotta">{conv.istLabel}</p>
                    <p className="text-sm font-semibold text-indigo-deep mt-1">{conv.localLabel}</p>
                    {conv.dayShiftNote && (
                      <p className="text-[11px] text-terracotta mt-0.5">{conv.dayShiftNote}</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="group-name" className="block text-xs font-semibold text-indigo-deep mb-1.5">
                Full Name
              </label>
              <input
                id="group-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-xl border border-sage-soft/55 bg-ivory/70 px-3.5 py-2.5 text-sm text-indigo-deep"
              />
            </div>

            <div>
              <label htmlFor="group-email" className="block text-xs font-semibold text-indigo-deep mb-1.5">
                Email Address
              </label>
              <input
                id="group-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-sage-soft/55 bg-ivory/70 px-3.5 py-2.5 text-sm text-indigo-deep"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-ivory/80 border border-sage-soft/45 p-4 space-y-3">
            <label className="flex items-start gap-2.5 text-xs sm:text-sm text-indigo-deep cursor-pointer">
              <input
                type="checkbox"
                checked={hasMedicalCondition}
                onChange={(e) => setHasMedicalCondition(e.target.checked)}
                className="mt-1 rounded border-sage-soft text-terracotta focus:ring-terracotta"
              />
              <span>
                Yes, I have a health condition, recent injury, or condition-specific therapeutic enquiry
              </span>
            </label>

            {hasMedicalCondition && (
              <div>
                <label htmlFor="group-cond-note" className="block text-xs text-ink/75 mb-1">
                  Brief note to carry into Personal Suitability Review:
                </label>
                <input
                  id="group-cond-note"
                  type="text"
                  value={conditionNote}
                  onChange={(e) => setConditionNote(e.target.value)}
                  placeholder="e.g., knee discomfort, back pain, pregnancy..."
                  className="w-full rounded-xl border border-sage-soft/55 bg-white px-3 py-2 text-xs text-indigo-deep"
                />
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs sm:text-sm text-indigo-deep cursor-pointer">
              <input
                type="checkbox"
                checked={healthConsentAccepted}
                onChange={(e) => setHealthConsentAccepted(e.target.checked)}
                className="mt-1 rounded border-sage-soft text-terracotta focus:ring-terracotta"
              />
              <span>
                I have read and accept the{' '}
                <Link to="/legal/health-consent" className="underline text-terracotta">
                  Health Consent
                </Link>{' '}
                and understand yoga does not replace medical care.
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-ink/75 cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappOptIn}
                onChange={(e) => setWhatsappOptIn(e.target.checked)}
                className="mt-1 rounded border-sage-soft text-terracotta focus:ring-terracotta"
              />
              <span>Optional: Receive class reminders via WhatsApp (only if supported & opted in).</span>
            </label>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-semibold text-terracotta">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-full bg-indigo-deep px-6 py-3 text-sm font-semibold text-ivory hover:bg-indigo-deep/90 transition"
          >
            Continue to Payment Preview
          </button>
        </form>
      )}

      {step === 'screening-redirect' && (
        <div className="rounded-2xl bg-terracotta/10 border border-terracotta/40 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h4 className="font-serif text-xl font-semibold text-indigo-deep">
                Individual Suitability Review Required
              </h4>
              <p className="text-sm text-ink/85">
                Per Samatva safety policy, condition-specific enquiries require an individual suitability review before enrolment — we never auto-accept condition-specific cases into a standard group batch.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                onSwitchToPersonal?.({
                  fullName,
                  email,
                  timeZone,
                  conditionNote,
                })
              }
              className="rounded-full bg-terracotta px-5 py-2.5 text-xs font-semibold text-ivory hover:bg-terracotta/90 transition"
            >
              Switch to Personal Suitability Enquiry
            </button>
            <button
              type="button"
              onClick={resetPreview}
              className="rounded-full border border-indigo-deep/30 px-4 py-2.5 text-xs font-semibold text-indigo-deep"
            >
              Edit Details
            </button>
          </div>
        </div>
      )}

      {step === 'payment' && (
        <div className="rounded-2xl bg-ivory/85 border border-sage-soft/50 p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-terracotta shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-serif text-xl font-semibold text-indigo-deep">
                Step 4 · Online Payment Preview (Verification Gate)
              </h4>
              <p className="text-xs text-ink/80">
                Never confirm before payment is verified. Review your draft summary below and simulate payment verification to preview Steps 5–6.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 border border-sage-soft/35 text-xs space-y-1.5 text-indigo-deep">
            <p>
              <strong>Level:</strong> {selectedLevel.title}
            </p>
            <p>
              <strong>Batch:</strong> {convertedSlot.istLabel} ({convertedSlot.localLabel})
            </p>
            <p>
              <strong>Draft Fee Reference:</strong> {PRICING_REFERENCES[0].displayAmount} (TBC by founder before live launch)
            </p>
            <p>
              <strong>Participant:</strong> {fullName} ({email})
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleVerifyPayment}
              className="rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-ivory hover:bg-terracotta/90 transition"
            >
              Verify & Complete Preview Payment
            </button>
            <button
              type="button"
              onClick={() => setStep('form')}
              className="rounded-full border border-indigo-deep/30 px-5 py-2.5 text-xs font-semibold text-indigo-deep"
            >
              Back
            </button>
          </div>
        </div>
      )}

      {step === 'confirmed' && paymentVerified && (
        <div className="rounded-2xl bg-indigo-deep text-ivory p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-terracotta shrink-0 mt-0.5" />
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-terracotta font-semibold">
                Steps 5 & 6 · Preview Confirmation
              </p>
              <h4 className="font-serif text-2xl font-semibold text-ivory mt-0.5">
                Booking Reference: {bookingId}
              </h4>
              <p className="text-xs text-ivory/80 mt-1">
                Simulated preview — in production, your receipt and private Google Meet link are emailed solely to {email}.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/10 p-4 space-y-2 text-xs text-ivory/90">
            <p className="font-semibold flex items-center gap-1.5 text-terracotta">
              <ShieldCheck className="w-4 h-4" />
              What You Will Need for Google Meet:
            </p>
            <div className="flex flex-wrap gap-2">
              {ONLINE_CHECKLIST.map((item) => (
                <span key={item.label} className="rounded-full bg-white/15 px-3 py-1">
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={resetPreview}
            className="rounded-full bg-ivory px-5 py-2 text-xs font-semibold text-indigo-deep hover:bg-terracotta hover:text-ivory transition"
          >
            Start Another Preview
          </button>
        </div>
      )}
    </div>
  );
}
