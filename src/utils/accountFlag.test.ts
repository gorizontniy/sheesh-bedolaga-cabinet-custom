// @vitest-environment jsdom
// @vitest-environment-options { "url": "https://cabinet.example.com/login" }
import { afterEach, describe, expect, it, vi } from 'vitest';
import { forgetAccount, markAccount } from './accountFlag';
import { tokenStorage } from './token';

describe('account flag', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    forgetAccount();
  });

  it('is shared with the site and carries nothing personal', () => {
    const write = vi.spyOn(document, 'cookie', 'set');
    markAccount();
    expect(write.mock.calls[0][0]).toBe(
      'sheesh_account=1; Max-Age=31536000; Path=/; SameSite=Lax; Secure; Domain=example.com',
    );
  });

  it('appears after a sign-in and outlives an expired session', () => {
    tokenStorage.setTokens('access', 'refresh');
    expect(document.cookie).toContain('sheesh_account=1');
    tokenStorage.clearTokens();
    expect(document.cookie).toContain('sheesh_account=1');
    forgetAccount();
    expect(document.cookie).not.toContain('sheesh_account');
  });
});
