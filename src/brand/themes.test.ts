import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { computeThemeCssVars } from '../hooks/useThemeColors';
import { isThemeEnabled, LIME_COLORS, themeClasses } from './themes';
import { zoneHex } from './zoneHex';

const css = readFileSync('src/styles/brand.css', 'utf-8').replaceAll('\r\n', '\n');
const limeBlock = css.slice(css.indexOf('.lime {\n  --color-champagne-50'));
const lime = Object.fromEntries(
  [...limeBlock.matchAll(/(--color-[a-z0-9-]+): ([^;!]+?)(?: !important)?;/g)].map((m) => [
    m[1],
    m[2],
  ]),
);

function luminance(triplet: string): number {
  const [r, g, b] = triplet.split(',').map((part) => {
    const c = Number(part.trim()) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe('lime theme', () => {
  it('keeps brand.css in step with LIME_COLORS', () => {
    const expected = computeThemeCssVars(LIME_COLORS);
    for (const [name, value] of Object.entries(lime)) {
      if (/urgent|critical|on-accent/.test(name)) continue;
      expect(value, name).toBe(expected[name]);
    }
    expect(lime['--color-champagne-200']).toBe('204, 255, 47');
  });

  it('is readable on the page and on cards', () => {
    for (const surface of ['--color-champagne-50', '--color-champagne-200']) {
      for (const text of ['champagne-500', 'champagne-600', 'champagne-900', 'accent-800']) {
        expect(contrast(lime[`--color-${text}`], lime[surface]), text).toBeGreaterThan(4.5);
      }
      for (const status of ['success', 'warning', 'error']) {
        const value = lime[`--color-${status}-800`];
        expect(contrast(value, lime[surface]), status).toBeGreaterThan(4.5);
      }
    }
    expect(contrast(lime['--color-on-accent'], lime['--color-accent-500'])).toBeGreaterThan(4.5);
  });

  it('leaves the shades that .light remaps to .light', () => {
    // An explicit 300/400 here would win over the remap and bring pale text back.
    expect(limeBlock).not.toMatch(/--color-(accent|success|warning|error)-(300|400):/);
  });

  it('rides on the light theme', () => {
    expect(themeClasses('lime')).toEqual(['light', 'lime']);
    expect(isThemeEnabled('lime', { dark: true, light: false })).toBe(false);
    expect(isThemeEnabled('lime', { dark: false, light: true })).toBe(true);
    expect(isThemeEnabled('sepia', { dark: true, light: true })).toBe(false);
  });

  it('gives inline status colours a readable shade outside the dark theme', () => {
    expect(zoneHex('dark', 'accent', LIME_COLORS)).toBeNull();
    expect(zoneHex('lime', 'accent', LIME_COLORS)).toMatch(/^#[0-9a-f]{6}$/);
  });
});
