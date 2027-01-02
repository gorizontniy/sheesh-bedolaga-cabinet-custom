import { createPendingCode } from './pendingCode';

const campaign = createPendingCode('campaign', 'campaign_slug');

/** Capture campaign slug from URL query param (?campaign=), store it with a TTL, and clean the URL. */
export const captureCampaignFromUrl = campaign.capture;

/** Consume (get + clear) the stored campaign slug. One-time use during auth. */
export const consumeCampaignSlug = campaign.consume;

/** Read stored campaign slug without clearing it (for email registration flow). */
export const getPendingCampaignSlug = campaign.read;
