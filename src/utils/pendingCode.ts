import { safeLocal } from './safeStorage';

const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const CODE_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * A code that came in the link (who invited the person, which ad brought them) and has to reach the
 * sign-up request. Losing it is silent: the account appears, the inviter gets nothing. So it lives in
 * two places, web storage and a cookie: one of them is enough, and a browser that refuses both still
 * keeps the code in memory and in the address.
 */
export function createPendingCode(param: string, key: string) {
  const ttlKey = `${key}_ttl`;
  const cookie = `sheesh_${key}`;

  function writeCookie(value: string, maxAge: number): void {
    try {
      const secure = window.location.protocol === 'https:' ? '; Secure' : '';
      // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is missing in Safari and Firefox.
      document.cookie = `${cookie}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
    } catch {}
  }

  function readCookie(): string | null {
    try {
      const pair = document.cookie.split('; ').find((c) => c.startsWith(`${cookie}=`));
      const value = pair?.slice(cookie.length + 1);
      return value && CODE_PATTERN.test(value) ? value : null;
    } catch {
      return null;
    }
  }

  function clear(): void {
    safeLocal.removeItem(key);
    safeLocal.removeItem(ttlKey);
    writeCookie('', 0);
  }

  /** The stored code, without clearing it. Expired entries are dropped; the cookie expires by itself. */
  function read(): string | null {
    const code = safeLocal.getItem(key);
    const ttl = Number(safeLocal.getItem(ttlKey) || Number.NaN);
    if (code && Date.now() <= ttl) return code;
    if (code) {
      safeLocal.removeItem(key);
      safeLocal.removeItem(ttlKey);
    }
    return readCookie();
  }

  /** Get and clear: one-time use during auth. */
  function consume(): string | null {
    const code = read();
    if (code) clear();
    return code;
  }

  /** Take the code from the address, keep it, and clean the address once the code is safe. */
  function capture(): void {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get(param);
      if (!code || !CODE_PATTERN.test(code)) return;

      const stored = safeLocal.setItem(key, code);
      const storedTtl = safeLocal.setItem(ttlKey, String(Date.now() + TTL_MS));
      writeCookie(code, TTL_MS / 1000);
      // Nowhere to keep it: leave it in the address, so a reload does not lose it.
      if (!(stored && storedTtl) && readCookie() !== code) return;

      params.delete(param);
      const search = params.toString();
      const url = window.location.pathname + (search ? `?${search}` : '') + window.location.hash;
      window.history.replaceState(null, '', url);
    } catch {}
  }

  return { capture, consume, read };
}
