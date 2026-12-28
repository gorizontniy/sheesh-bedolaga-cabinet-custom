import { describe, expect, it } from 'vitest';
import { locationGroups } from './locations';

const SMART = { uuid: 'B4528673-BAC5-427F-B2E0-6B5E4CF22416' };
const BYPASS = { uuid: 'f1c6f786-0c75-4362-a285-47798e758541' };
const RU = { uuid: '3b54bbba-863e-495e-ab65-6b9b41adf860' };

describe('locationGroups', () => {
  it('keeps one order whatever the server returns', () => {
    expect(locationGroups([RU, BYPASS, SMART]).map((g) => g.key)).toEqual([
      'smart',
      'bypass',
      'ru',
    ]);
  });

  it('lists every country in both modes', () => {
    const codes = locationGroups([SMART, BYPASS]).map((g) => g.chips.map((c) => c.countryCode));
    expect(codes).toEqual([
      ['DE', 'NL', 'FI', 'SE', 'US'],
      ['DE', 'NL', 'FI', 'SE', 'US'],
    ]);
  });

  it('hides the bypass group when the LTE squad was taken away, and unknown squads always', () => {
    expect(locationGroups([SMART, { uuid: 'internal' }]).map((g) => g.key)).toEqual(['smart']);
    expect(locationGroups([])).toEqual([]);
  });
});
