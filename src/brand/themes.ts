import type { EnabledThemes, ThemeColors } from '../types/theme';

/**
 * Three looks of the Sheesh brand. Lime is a variant of the light theme: <html> carries both
 * classes, so every `.light` rule applies and `brand.css` only swaps the palette. The server
 * knows nothing about it, that is why its availability follows the light theme.
 */
export type Theme = 'dark' | 'light' | 'lime';

export const THEMES: readonly Theme[] = ['dark', 'light', 'lime'];

/** Page colour of the lime theme used outside CSS (Telegram header and background). */
export const LIME_PAGE = '#ccff2f';

/** Source of the `.lime` block in brand.css. Only the light half and the status colours apply. */
export const LIME_COLORS: ThemeColors = {
  accent: '#0e0f12',
  darkBackground: '#0a0a0b',
  darkSurface: '#141518',
  darkText: '#f1f2ee',
  darkTextSecondary: '#a7abb4',
  lightBackground: LIME_PAGE,
  lightSurface: '#e2ff8a',
  lightText: '#0e0f12',
  lightTextSecondary: '#36400f',
  success: '#1f6b34',
  warning: '#8a4300',
  error: '#b3151f',
};

export function isThemeEnabled(theme: string, enabled: EnabledThemes): theme is Theme {
  if (theme === 'lime' || theme === 'light') return enabled.light;
  return theme === 'dark' && enabled.dark;
}

export function themeClasses(theme: Theme): string[] {
  return theme === 'lime' ? ['light', 'lime'] : [theme];
}
