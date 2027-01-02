// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { captureCampaignFromUrl, getPendingCampaignSlug } from './campaign';
import { captureReferralFromUrl, consumeReferralCode, getPendingReferralCode } from './referral';

const open = (url: string) => window.history.replaceState(null, '', url);
const dropCookies = () => {
  for (const c of document.cookie.split('; ')) {
    // biome-ignore lint/suspicious/noDocumentCookie: test clean-up.
    document.cookie = `${c.split('=')[0]}=; Max-Age=0; Path=/`;
  }
};

describe('codes from the link', () => {
  beforeEach(() => {
    consumeReferralCode();
    localStorage.clear();
    dropCookies();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    consumeReferralCode();
    open('/login');
  });

  it('keeps the inviter and cleans the address', () => {
    open('/login?ref=refA1_b&next=1');
    captureReferralFromUrl();
    expect(getPendingReferralCode()).toBe('refA1_b');
    expect(window.location.search).toBe('?next=1');
  });

  it('survives web storage being wiped', () => {
    open('/login?ref=refA1_b');
    captureReferralFromUrl();
    localStorage.clear();
    expect(getPendingReferralCode()).toBe('refA1_b');
  });

  it('survives a browser that refuses web storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('no', 'QuotaExceededError');
    });
    open('/login?ref=refA1_b');
    captureReferralFromUrl();
    expect(getPendingReferralCode()).toBe('refA1_b');
  });

  it('leaves the code in the address when nothing can keep it', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('no', 'QuotaExceededError');
    });
    vi.spyOn(document, 'cookie', 'get').mockReturnValue('');
    open('/login?ref=refA1_b');
    captureReferralFromUrl();
    expect(window.location.search).toBe('?ref=refA1_b');
    expect(getPendingReferralCode()).toBe('refA1_b');
  });

  it('is used once', () => {
    open('/login?ref=refA1_b');
    captureReferralFromUrl();
    expect(consumeReferralCode()).toBe('refA1_b');
    expect(getPendingReferralCode()).toBeNull();
    expect(document.cookie).not.toContain('refA1_b');
  });

  it('expires after a day', () => {
    open('/login?ref=refA1_b');
    captureReferralFromUrl();
    dropCookies();
    vi.useFakeTimers({ now: Date.now() + 25 * 60 * 60 * 1000 });
    expect(getPendingReferralCode()).toBeNull();
  });

  it('ignores a broken code and does not mix it with the campaign', () => {
    open('/login?ref=%3Cscript%3E&campaign=site_landing');
    captureReferralFromUrl();
    captureCampaignFromUrl();
    expect(getPendingReferralCode()).toBeNull();
    expect(getPendingCampaignSlug()).toBe('site_landing');
  });
});
