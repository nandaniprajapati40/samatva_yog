import { useState } from 'react';
import { Clock, Globe, Info, Video } from 'lucide-react';
import { MORNING_SLOTS_IST, PRICING_REFERENCES } from '../../data/samatvaData';
import {
  detectVisitorTimezone,
  formatIstSlotInTimezone,
  getTimeZoneOptions,
} from '../../utils/timezone';

export function TimezoneSchedule({ showPricing = true }: { showPricing?: boolean }) {
  const [selectedZone, setSelectedZone] = useState<string>(() => detectVisitorTimezone());
  const zoneOptions = getTimeZoneOptions(selectedZone);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white/85 border border-sage-soft/45 p-6 sm:p-8 shadow-soft space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-terracotta font-semibold">
              <Video className="w-4 h-4" />
              <span>Live Online on Google Meet · Draft Timetable</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-indigo-deep mt-1">
              Morning Slots (IST) & Your Local Time
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <label
              htmlFor="visitor-timezone-select"
              className="text-xs font-semibold text-indigo-deep flex items-center gap-1.5"
            >
              <Globe className="w-4 h-4 text-terracotta" />
              <span>Your Local Time Zone:</span>
            </label>
            <select
              id="visitor-timezone-select"
              aria-label="Your local time zone"
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
              className="rounded-xl border border-sage-soft/60 bg-ivory px-3.5 py-2 text-xs font-medium text-indigo-deep focus:outline-none focus:ring-2 focus:ring-terracotta"
            >
              {zoneOptions.map((tz) => (
                <option key={tz.zone} value={tz.zone}>
                  {tz.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MORNING_SLOTS_IST.map((slot) => {
            const converted = formatIstSlotInTimezone(
              slot.startHourIst,
              slot.endHourIst,
              selectedZone
            );
            return (
              <div
                key={slot.id}
                className="rounded-2xl bg-ivory/80 border border-sage-soft/40 p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-terracotta font-semibold">
                    {slot.label}
                  </span>
                  <p className="font-serif text-xl font-semibold text-indigo-deep">
                    {converted.istLabel}
                  </p>
                </div>

                <div className="pt-3 border-t border-sage-soft/30 space-y-1">
                  <p className="text-xs font-semibold text-indigo-deep flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-terracotta" />
                    <span>{converted.localLabel}</span>
                  </p>
                  {converted.dayShiftNote && (
                    <p className="text-[11px] font-semibold text-terracotta">
                      {converted.dayShiftNote} relative to IST
                    </p>
                  )}
                  <p className="text-[11px] text-ink/65">{slot.capacityNote}</p>
                </div>
              </div>
            );
          })}

          <div className="rounded-2xl border-2 border-dashed border-terracotta/45 bg-ivory/40 p-5 flex flex-col justify-between gap-3">
            <div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-terracotta font-semibold">
                Upcoming Addition
              </span>
              <p className="font-serif text-xl font-semibold text-indigo-deep mt-1">
                Evening: To Be Announced
              </p>
            </div>
            <p className="text-xs text-ink/70">
              Batch length, weekly days, trial options & holiday rules are pending founder confirmation before launch.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-sage-soft/20 border border-sage-soft/40 px-4 py-3 flex items-start gap-2.5 text-xs text-indigo-deep">
          <Info className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
          <span>
            Reconfirm live batch availability before enrolling — slots shown reflect the brochure planning schedule (p. 16).
          </span>
        </div>
      </div>

      {showPricing && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PRICING_REFERENCES.map((tier) => (
            <div
              key={tier.id}
              className="rounded-3xl bg-white/85 border border-sage-soft/45 p-7 shadow-soft flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-terracotta/15 border border-terracotta/30 px-3 py-0.5 text-[11px] font-semibold text-terracotta">
                    Draft Reference · TBC
                  </span>
                  <span className="text-xs text-ink/60">Earlier planning tier</span>
                </div>
                <h4 className="font-serif text-2xl font-semibold text-indigo-deep">{tier.title}</h4>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-4xl font-bold text-indigo-deep">
                    {tier.displayAmount}
                  </span>
                  <span className="text-xs text-ink/70">{tier.period}</span>
                </div>
                <ul className="space-y-1.5 text-xs text-ink/80 pt-2">
                  {tier.notes.map((note) => (
                    <li key={note}>• {note}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
