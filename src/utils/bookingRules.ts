export interface GroupEligibilityInput {
  hasMedicalCondition: boolean;
  healthConsentAccepted: boolean;
  paymentVerified: boolean;
}

export interface GroupEligibilityResult {
  canConfirm: boolean;
  requiresPersonalScreening: boolean;
  blockReason?: string;
}

export function evaluateGroupEligibility(
  input: GroupEligibilityInput
): GroupEligibilityResult {
  if (input.hasMedicalCondition) {
    return {
      canConfirm: false,
      requiresPersonalScreening: true,
      blockReason:
        'Condition-specific enquiries require an individual suitability review before enrolment.',
    };
  }

  if (!input.healthConsentAccepted) {
    return {
      canConfirm: false,
      requiresPersonalScreening: false,
      blockReason: 'Please review and accept the Health Consent before proceeding.',
    };
  }

  if (!input.paymentVerified) {
    return {
      canConfirm: false,
      requiresPersonalScreening: false,
      blockReason: 'Booking confirmation unlocks only after online payment is verified.',
    };
  }

  return {
    canConfirm: true,
    requiresPersonalScreening: false,
  };
}

export function generatePreviewBookingId(prefix = 'SMTV'): string {
  const min = 36 ** 3;
  const max = 36 ** 4;
  const token = Math.floor(min + Math.random() * (max - min))
    .toString(36)
    .toUpperCase();
  return `${prefix}-${token}`;
}
