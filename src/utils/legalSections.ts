export interface LegalSection {
  id: string;
  /** "3" from "3. Режимы подключения", empty when the heading has no number. */
  number: string;
  title: string;
  html: string;
}

/**
 * Splits a sanitised document into its headed parts, so a page can list them and set each heading
 * apart. Text before the first heading becomes a part without a title.
 */
export function splitLegalSections(html: string): LegalSection[] {
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  const sections: LegalSection[] = [];
  let current: LegalSection | null = null;

  const holder = document.createElement('div');
  const flush = () => {
    if (current && (current.title || holder.textContent?.trim())) {
      sections.push({ ...current, html: holder.innerHTML.trim() });
    }
    holder.replaceChildren();
  };

  for (const node of Array.from(body.childNodes)) {
    if (node instanceof HTMLElement && /^H[1-4]$/.test(node.tagName)) {
      flush();
      const text = (node.textContent ?? '').trim();
      const [, number = '', title = text] = /^(\d+)[.)]\s+(.+)$/.exec(text) ?? [];
      current = { id: `part-${sections.length + 1}`, number, title, html: '' };
      continue;
    }
    current ??= { id: `part-${sections.length + 1}`, number: '', title: '', html: '' };
    holder.appendChild(node);
  }
  flush();
  return sections;
}
