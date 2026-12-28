import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { splitLegalSections } from '@/utils/legalSections';
import { uiLocale } from '@/utils/uiLocale';

interface LegalDocumentProps {
  /** Sanitised HTML: pass it through formatContent or sanitizeRichHtml first. */
  html: string;
  updatedAt?: string | null;
  /** A contents list beside the text on wide screens. */
  contents?: boolean;
}

/** A legal text set as a page of ours: brand headings, calm text, hairlines between the parts. */
export function LegalDocument({ html, updatedAt, contents = false }: LegalDocumentProps) {
  const { t } = useTranslation();
  const sections = useMemo(() => splitLegalSections(html), [html]);
  const titled = sections.filter((section) => section.title);
  const withContents = contents && titled.length > 2;

  return (
    <div className={cn(withContents && 'lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10')}>
      {withContents && (
        <nav aria-label={t('info.contents')} className="hidden lg:block">
          <ul className="sticky top-6 space-y-0.5">
            {titled.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block rounded-lg px-3 py-1.5 text-sm leading-snug text-dark-400 transition-colors duration-200 hover:bg-dark-800/50 hover:text-dark-50"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <article className="bento-card min-w-0 divide-y divide-dark-700/40 !px-5 !py-0 sm:!px-8">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-6 py-6 sm:py-8">
            {section.title && (
              <h2 className="mb-3 flex gap-3 font-display text-lg font-semibold leading-snug tracking-tight text-dark-50 sm:text-xl">
                {section.number && (
                  <span className="shrink-0 tabular-nums text-accent-400">{section.number}</span>
                )}
                <span className="min-w-0 text-balance">{section.title}</span>
              </h2>
            )}
            <div
              className="prose prose-invert max-w-[68ch] overflow-x-auto text-pretty"
              dangerouslySetInnerHTML={{ __html: section.html }}
            />
          </section>
        ))}
        {updatedAt && (
          <p className="py-5 text-sm text-dark-400">
            {t('info.updatedAt')}: {new Date(updatedAt).toLocaleDateString(uiLocale())}
          </p>
        )}
      </article>
    </div>
  );
}
