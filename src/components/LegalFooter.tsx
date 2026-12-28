import { useTranslation } from 'react-i18next';
import { useLegalLinks } from './legalLinks';

interface LegalFooterProps {
  className?: string;
}

export default function LegalFooter({ className = '' }: LegalFooterProps) {
  const { t } = useTranslation();
  const links = useLegalLinks();

  return (
    // Ссылки разведены зазором, без «·» между ними: на узком экране ряд
    // переносится, и точка оставалась висеть в конце первой строки.
    <footer
      className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-[11px] leading-relaxed text-dark-500 ${className}`}
    >
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-accent-400"
        >
          {t(link.labelKey)}
        </a>
      ))}
    </footer>
  );
}
