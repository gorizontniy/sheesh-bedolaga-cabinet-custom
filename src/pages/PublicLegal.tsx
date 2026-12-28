import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';
import { BrandMark } from '@/brand/BrandMark';
import { ThemeSwitch } from '@/brand/ThemeSwitch';
import { Skeleton, SkeletonGroup } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { brandingApi, type BrandingInfo } from '../api/branding';
import { infoApi } from '../api/info';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { LegalDocument } from '../components/LegalDocument';
import { LEGAL_LINKS, type PublicLegalDoc, useLegalLinks } from '../components/legalLinks';
import { formatContent } from '../utils/legalContent';

const FETCH: Record<
  PublicLegalDoc,
  (language?: string) => Promise<{ content: string; updated_at: string | null }>
> = {
  offer: infoApi.getPublicOffer,
  privacy: infoApi.getPrivacyPolicy,
  rules: infoApi.getRules,
  recurrent: infoApi.getRecurrentPayments,
};

// Public, unauthenticated viewer for the legal documents linked from the login
// footer. Reads the same public /cabinet/info endpoints the authenticated Info page
// uses, so the pages are reachable before login instead of bouncing to /login.
export default function PublicLegal({ doc }: { doc: PublicLegalDoc }) {
  const { t, i18n } = useTranslation();
  const locale = (i18n.language ?? '').split('-')[0];
  const links = useLegalLinks();
  const { data: branding } = useQuery<BrandingInfo>({
    queryKey: ['branding'],
    queryFn: brandingApi.getBranding,
    staleTime: 60 * 1000,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ['public-legal', doc, locale],
    queryFn: () => FETCH[doc](locale),
    staleTime: 5 * 60 * 1000,
  });

  const labelKey = LEGAL_LINKS.find((link) => link.doc === doc)?.labelKey ?? 'footer.offer';
  const appName = branding?.name ?? import.meta.env.VITE_APP_NAME ?? '';

  return (
    <div className="min-h-viewport bg-dark-950 px-4 pb-16 sm:px-6">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 py-4 sm:py-6">
        <Link to="/login" className="flex min-w-0 items-center gap-2.5" aria-label={appName}>
          <BrandMark className="h-9 w-9" />
          <span className="truncate font-display text-base font-semibold tracking-tight text-dark-50">
            {appName}
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeSwitch className="hidden sm:flex" />
          <ThemeSwitch compact className="sm:hidden" />
          <LanguageSwitcher />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl pt-6 sm:pt-10">
        <h1 className="text-balance font-display text-[clamp(1.2rem,5.9vw,1.75rem)] font-semibold leading-tight tracking-tight text-dark-50 sm:text-4xl">
          {t(labelKey)}
        </h1>

        {links.length > 1 && (
          <nav aria-label={t('info.documents')} className="mb-6 mt-5 flex flex-wrap gap-2 sm:mb-8">
            {links.map((link) => (
              <NavLink
                key={link.doc}
                to={link.href}
                className={cn(
                  'rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200',
                  link.doc === doc
                    ? 'border-accent-500 bg-accent-500 text-on-accent'
                    : 'border-dark-700/60 text-dark-300 hover:border-dark-500 hover:text-dark-50',
                )}
              >
                {t(link.labelKey)}
              </NavLink>
            ))}
          </nav>
        )}

        {isLoading ? (
          <SkeletonGroup className="space-y-3">
            <Skeleton variant="card" count={3} className="h-24" />
          </SkeletonGroup>
        ) : isError || !data?.content ? (
          <div className="bento-card text-dark-400">{t('info.documentUnavailable')}</div>
        ) : (
          <LegalDocument html={formatContent(data.content)} updatedAt={data.updated_at} contents />
        )}

        <Link to="/login" className="btn-secondary mt-8">
          {t('auth.backToLogin')}
        </Link>
      </main>
    </div>
  );
}
