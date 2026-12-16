export const POPULAR_TIMEZONES: ReadonlyArray<{ zone: string; label: string }> = [
  { zone: 'Asia/Kolkata', label: 'India (IST · Asia/Kolkata)' },
  { zone: 'Asia/Dubai', label: 'Dubai (GST · Asia/Dubai)' },
  { zone: 'Asia/Singapore', label: 'Singapore (SGT · Asia/Singapore)' },
  { zone: 'Europe/London', label: 'London (UK · Europe/London)' },
  { zone: 'Europe/Berlin', label: 'Berlin (CET · Europe/Berlin)' },
  { zone: 'America/New_York', label: 'New York (ET · America/New_York)' },
  { zone: 'America/Los_Angeles', label: 'Los Angeles (PT · America/Los_Angeles)' },
  { zone: 'Australia/Sydney', label: 'Sydney (AET · Australia/Sydney)' },
];

function isValidTimeZone(tz: string): boolean {
  if (!tz || typeof tz !== 'string') return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function detectVisitorTimezone(): string {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved && isValidTimeZone(resolved)) {
      return resolved;
    }
  } catch {
    // Fallback handled below
  }
  return 'Asia/Kolkata';
}

export function getTimeZoneOptions(
  selectedZone: string
): ReadonlyArray<{ zone: string; label: string }> {
  if (POPULAR_TIMEZONES.some((z) => z.zone === selectedZone)) {
    return POPULAR_TIMEZONES;
  }
  return [{ zone: selectedZone, label: `Detected (${selectedZone})` }, ...POPULAR_TIMEZONES];
}

function formatHourAmPm(hour24: number): string {
  const normalized = ((hour24 % 24) + 24) % 24;
  const period = normalized >= 12 ? 'PM' : 'AM';
  const hour12 = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${hour12}:00 ${period}`;
}

function getCalendarPartsInZone(date: Date, timeZone: string): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  return {
    year: Number(parts.find((p) => p.type === 'year')?.value ?? '2026'),
    month: Number(parts.find((p) => p.type === 'month')?.value ?? '1'),
    day: Number(parts.find((p) => p.type === 'day')?.value ?? '15'),
  };
}

function getDayNumberInZone(date: Date, timeZone: string): number {
  const { year, month, day } = getCalendarPartsInZone(date, timeZone);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
}

function formatTimeInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatIstSlotInTimezone(
  startHourIst: number,
  endHourIst: number,
  targetTimeZone: string,
  referenceDate: Date = new Date()
): {
  istLabel: string;
  localLabel: string;
  dayShiftNote: string;
  resolvedZone: string;
} {
  const resolvedZone = isValidTimeZone(targetTimeZone) ? targetTimeZone : 'Asia/Kolkata';
  const istLabel = `${formatHourAmPm(startHourIst)} – ${formatHourAmPm(endHourIst)} IST`;

  // Derive today's IST calendar date so DST transitions in target timezones stay accurate year-round.
  const istRef = getCalendarPartsInZone(referenceDate, 'Asia/Kolkata');
  const startUtcMs = Date.UTC(istRef.year, istRef.month - 1, istRef.day, startHourIst, 0) - 330 * 60_000;
  const endUtcMs = Date.UTC(istRef.year, istRef.month - 1, istRef.day, endHourIst, 0) - 330 * 60_000;
  const startDate = new Date(startUtcMs);
  const endDate = new Date(endUtcMs);

  const istDay = getDayNumberInZone(startDate, 'Asia/Kolkata');
  const localDay = getDayNumberInZone(startDate, resolvedZone);
  const diff = localDay - istDay;

  let dayShiftNote = '';
  if (diff < 0) {
    dayShiftNote = `(${diff} day)`;
  } else if (diff > 0) {
    dayShiftNote = `(+${diff} day)`;
  }

  const localStart = formatTimeInZone(startDate, resolvedZone);
  const localEnd = formatTimeInZone(endDate, resolvedZone);
  const tzAbbr =
    new Intl.DateTimeFormat('en-US', {
      timeZone: resolvedZone,
      timeZoneName: 'short',
    })
      .formatToParts(startDate)
      .find((p) => p.type === 'timeZoneName')?.value ?? resolvedZone;

  return {
    istLabel,
    localLabel: `${localStart} – ${localEnd} ${tzAbbr}`,
    dayShiftNote,
    resolvedZone,
  };
}
