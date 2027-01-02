import { createPendingCode } from './pendingCode';

const referral = createPendingCode('ref', 'referral_code');

/** Capture referral code from URL query param (?ref=), store it with a TTL, and clean the URL. */
export const captureReferralFromUrl = referral.capture;

/** Consume (get + clear) the stored referral code. One-time use during auth. */
export const consumeReferralCode = referral.consume;

/** Read stored referral code without clearing it (for UI display). */
export const getPendingReferralCode = referral.read;
