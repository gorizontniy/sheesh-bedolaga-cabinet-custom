import { useQuery } from '@tanstack/react-query';
import { infoApi, type InfoVisibility } from '../api/info';

export type PublicLegalDoc = 'offer' | 'privacy' | 'rules' | 'recurrent';

export const LEGAL_LINKS: { doc: PublicLegalDoc; href: string; labelKey: string }[] = [
  { doc: 'offer', href: '/offer', labelKey: 'footer.offer' },
  { doc: 'privacy', href: '/privacy', labelKey: 'footer.privacy' },
  { doc: 'rules', href: '/rules', labelKey: 'footer.rules' },
  { doc: 'recurrent', href: '/recurrent-payments', labelKey: 'footer.recurrent' },
];

/** The documents the operator shows on the web. All of them until the answer arrives. */
export function useLegalLinks() {
  const { data } = useQuery<InfoVisibility>({
    queryKey: ['info-visibility'],
    queryFn: infoApi.getVisibility,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  return LEGAL_LINKS.filter((link) => data?.[link.doc] !== false);
}
