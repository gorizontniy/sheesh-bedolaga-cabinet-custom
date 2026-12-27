import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import { usePlatform } from '@/platform';
import { isThemeEnabled, THEMES, type Theme } from './themes';

const SWATCH: Record<Theme, string> = {
  dark: 'bg-[#0e0f12]',
  light: 'bg-[#f3f3ee]',
  lime: 'bg-[#ccff2f]',
};

/** Three colour dots, one per theme. Hidden when the operator leaves a single theme on. */
export function ThemeSwitch({
  className,
  compact = false,
  onPick,
}: {
  className?: string;
  /** One dot that steps through the themes: phones have no room for three. */
  compact?: boolean;
  onPick?: () => void;
}) {
  const { t } = useTranslation();
  const { theme, setTheme, nextTheme, enabledThemes } = useTheme();
  const { haptic } = usePlatform();
  const available = THEMES.filter((item) => isThemeEnabled(item, enabledThemes));
  if (available.length < 2) return null;

  const pick = (item: Theme) => {
    haptic.impact('light');
    setTheme(item);
    onPick?.();
  };

  if (compact) {
    const label = t(`theme.${nextTheme}`);
    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => pick(nextTheme)}
        className={cn(
          'grid h-[38px] w-[38px] shrink-0 place-items-center rounded-linear-lg border border-dark-700/50 bg-dark-800/50',
          className,
        )}
      >
        <span
          className={cn(
            'h-4 w-4 rounded-full border border-dark-400/60 transition-colors duration-200',
            SWATCH[nextTheme],
          )}
        />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label={t('theme.colors')}
      className={cn(
        'flex shrink-0 items-center rounded-xl border border-dark-700/50 bg-dark-800/50 p-0.5',
        className,
      )}
    >
      {available.map((item) => {
        const active = item === theme;
        const label = t(`theme.${item}`);
        return (
          <button
            key={item}
            type="button"
            aria-pressed={active}
            aria-label={label}
            title={label}
            onClick={() => pick(item)}
            className={cn(
              'grid h-8 w-7 place-items-center rounded-[10px] transition-colors duration-200',
              active ? 'bg-dark-700/80' : 'hover:bg-dark-700/40',
            )}
          >
            <span
              className={cn(
                'h-3.5 w-3.5 rounded-full border border-dark-400/60 transition-transform duration-200',
                SWATCH[item],
                active && 'scale-125 border-dark-100',
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
