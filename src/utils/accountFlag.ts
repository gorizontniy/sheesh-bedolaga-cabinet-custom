const NAME = 'sheesh_account';
const YEAR = 365 * 24 * 60 * 60;

/** cabinet.example.com shares the flag with example.com; other hosts keep it to themselves. */
function scope(): string {
  const parent = /^cabinet\.(.+\..+)$/.exec(window.location.hostname)?.[1];
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  return `; Path=/; SameSite=Lax${secure}${parent ? `; Domain=${parent}` : ''}`;
}

/**
 * Tells our site that this browser belongs to a customer, so it can offer the cabinet instead of
 * the trial. Only "1", no id and no token. It outlives an expired session on purpose: the person is
 * still a customer. Signing out removes it.
 */
export function markAccount(): void {
  try {
    // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is missing in Safari and Firefox.
    document.cookie = `${NAME}=1; Max-Age=${YEAR}${scope()}`;
  } catch {}
}

export function forgetAccount(): void {
  try {
    // biome-ignore lint/suspicious/noDocumentCookie: see markAccount.
    document.cookie = `${NAME}=; Max-Age=0${scope()}`;
  } catch {}
}
