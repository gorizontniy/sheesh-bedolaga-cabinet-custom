// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { splitLegalSections } from './legalSections';

describe('splitLegalSections', () => {
  it('takes the number out of a heading and keeps the text under it', () => {
    const parts = splitLegalSections(
      '<h4>1. Общие положения</h4><p>1.1. Текст</p><h4>Чек</h4><ul><li>а</li></ul>',
    );
    expect(parts).toEqual([
      { id: 'part-1', number: '1', title: 'Общие положения', html: '<p>1.1. Текст</p>' },
      { id: 'part-2', number: '', title: 'Чек', html: '<ul><li>а</li></ul>' },
    ]);
  });

  it('keeps text before the first heading and text without headings at all', () => {
    expect(splitLegalSections('<p>Вступление</p><h4>1. Дальше</h4><p>x</p>')[0]).toMatchObject({
      title: '',
      html: '<p>Вступление</p>',
    });
    expect(splitLegalSections('<p>Один абзац</p>')).toHaveLength(1);
    expect(splitLegalSections('')).toEqual([]);
  });
});
