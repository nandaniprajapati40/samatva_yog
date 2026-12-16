import { describe, expect, it } from 'vitest';
import { evaluateGroupEligibility, generatePreviewBookingId } from './bookingRules';
import { BRAND, INTEGRATIVE_SCOPE, INSTRUCTOR, MEDIA_ASSETS } from '../data/samatvaData';

describe('booking rules & brief compliance', () => {
  it('blocks instant group confirmation when student reports a medical condition', () => {
    const res = evaluateGroupEligibility({
      hasMedicalCondition: true,
      healthConsentAccepted: true,
      paymentVerified: true,
    });
    expect(res.canConfirm).toBe(false);
    expect(res.requiresPersonalScreening).toBe(true);
    expect(res.blockReason).toBeTruthy();
  });

  it('blocks confirmation until payment is verified', () => {
    const res = evaluateGroupEligibility({
      hasMedicalCondition: false,
      healthConsentAccepted: true,
      paymentVerified: false,
    });
    expect(res.canConfirm).toBe(false);
    expect(res.requiresPersonalScreening).toBe(false);
    expect(res.blockReason).toMatch(/payment/i);
  });

  it('allows confirmation only when consent is accepted, no condition, and payment verified', () => {
    const res = evaluateGroupEligibility({
      hasMedicalCondition: false,
      healthConsentAccepted: true,
      paymentVerified: true,
    });
    expect(res.canConfirm).toBe(true);
    expect(res.requiresPersonalScreening).toBe(false);
  });

  it('generates SMTV- prefixed preview booking IDs', () => {
    const id = generatePreviewBookingId();
    expect(id).toMatch(/^SMTV-[A-Z0-9]{4,}$/);
  });

  it('excludes duplicate WA0084 and AI-watermarked IMG_20261210_122621 from MEDIA_ASSETS', () => {
    const serialized = JSON.stringify(MEDIA_ASSETS);
    expect(serialized).not.toContain('WA0084');
    expect(serialized).not.toContain('IMG_20261210_122621');
    expect(MEDIA_ASSETS.videos).toHaveLength(4);
    expect(MEDIA_ASSETS.gallery.length).toBeGreaterThanOrEqual(5);
  });

  it('honors brand copy, Pranic Healing, Acupuncture, Panchakarma, and instructor pursuing status', () => {
    expect(BRAND.brandLine).toBe('Beyond the Mat — A Journey Towards Inner Balance');
    expect(JSON.stringify(BRAND)).not.toContain('Bring Balance Into Life');

    const pranic = INTEGRATIVE_SCOPE.find((item) => item.topic === 'Pranic Healing');
    expect(pranic).toBeDefined();
    expect(pranic?.status).not.toBe('Certified');
    expect(pranic?.isServiceOffered).toBe(false);

    const acupuncture = INTEGRATIVE_SCOPE.find((item) => item.topic === 'Acupuncture');
    const panchakarma = INTEGRATIVE_SCOPE.find((item) => item.topic === 'Panchakarma');
    expect(acupuncture?.isServiceOffered).toBe(false);
    expect(panchakarma?.isServiceOffered).toBe(false);
    expect(INSTRUCTOR.degreeStatus.toLowerCase()).toContain('pursuing');
  });
});
