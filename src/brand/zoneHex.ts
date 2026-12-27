import { computeThemeCssVars } from '../hooks/useThemeColors';
import type { ThemeColors } from '../types/theme';
import type { TrafficColorKey } from '../utils/trafficZone';
import { LIME_COLORS, type Theme } from './themes';

function toHex(triplet: string): string {
  return `#${triplet
    .split(',')
    .map((part) => Number(part.trim()).toString(16).padStart(2, '0'))
    .join('')}`;
}

/**
 * The status colour as hex for places that append an alpha to it. On the light themes the raw
 * brand lime is unreadable, so they get the same dark shade the text utilities use there.
 * null = dark theme, the caller keeps the operator's colour.
 */
export function zoneHex(theme: Theme, key: TrafficColorKey, colors: ThemeColors): string | null {
  if (theme === 'dark') return null;
  const palette = theme === 'lime' ? LIME_COLORS : colors;
  return toHex(computeThemeCssVars(palette)[`--color-${key}-800`]);
}
