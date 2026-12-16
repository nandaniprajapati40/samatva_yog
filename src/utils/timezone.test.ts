import { describe, expect, it, vi } from 'vitest';
import {
  formatIstSlotInTimezone,
  detectVisitorTimezone,
  getTimeZoneOptions,
} from './timezone';

describe('timezone utilities', () => {
  it('formats 4-5 AM IST in Asia/Kolkata with no day shift', () => {
    const res = formatIstSlotInTimezone(4, 5, 'Asia/Kolkata', new Date(Date.UTC(2026, 0, 15)));
    expect(res.istLabel).toBe('4:00 AM – 5:00 AM IST');
    expect(res.localLabel).toContain('4:00 AM');
    expect(res.localLabel).toContain('5:00 AM');
    expect(res.dayShiftNote).toBe('');
    expect(res.resolvedZone).toBe('Asia/Kolkata');
  });

  it('converts 4-5 AM IST to America/New_York accurately in winter (EST) and summer (EDT)', () => {
    const winter = formatIstSlotInTimezone(
      4,
      5,
      'America/New_York',
      new Date(Date.UTC(2026, 0, 15, 12, 0))
    );
    expect(winter.localLabel).toBe('5:30 PM – 6:30 PM EST');
    expect(winter.dayShiftNote).toBe('(-1 day)');

    const summer = formatIstSlotInTimezone(
      4,
      5,
      'America/New_York',
      new Date(Date.UTC(2026, 6, 15, 12, 0))
    );
    expect(summer.localLabel).toBe('6:30 PM – 7:30 PM EDT');
    expect(summer.dayShiftNote).toBe('(-1 day)');
  });

  it('falls back gracefully to Asia/Kolkata for invalid timezone strings', () => {
    const res = formatIstSlotInTimezone(6, 7, 'Invalid/Timezone');
    expect(res.resolvedZone).toBe('Asia/Kolkata');
    expect(res.istLabel).toBe('6:00 AM – 7:00 AM IST');
    expect(res.dayShiftNote).toBe('');
  });

  it('detectVisitorTimezone falls back to Asia/Kolkata when Intl returns invalid or empty zone', () => {
    const origDateTimeFormat = Intl.DateTimeFormat;
    const spy = vi.spyOn(Intl, 'DateTimeFormat').mockImplementation((...args) => {
      const instance = new origDateTimeFormat(...args);
      return {
        ...instance,
        format: instance.format.bind(instance),
        formatToParts: instance.formatToParts.bind(instance),
        resolvedOptions: () => ({ ...instance.resolvedOptions(), timeZone: '' }),
      } as Intl.DateTimeFormat;
    });

    expect(detectVisitorTimezone()).toBe('Asia/Kolkata');
    spy.mockRestore();
  });

  it('prepends custom detected timezone option in getTimeZoneOptions when unlisted', () => {
    const opts = getTimeZoneOptions('America/Chicago');
    expect(opts[0]).toEqual({
      zone: 'America/Chicago',
      label: 'Detected (America/Chicago)',
    });
  });
});
