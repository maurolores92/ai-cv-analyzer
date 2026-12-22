import { describe, expect, it } from 'vitest';
import { locateQuote, type TextRun } from './locate-quote';

const run = (text: string, top: number, left = 0, width = 0.5): TextRun => ({
  text,
  box: { left, top, width, height: 0.02 },
});

describe('locateQuote', () => {
  it('finds the page and the lines of a quote split by a line break', () => {
    const pages = [
      [run('Ana Pérez', 0.1)],
      [run('Responsable de aten-', 0.1), run('ción al cliente', 0.13)],
    ];
    const location = locateQuote(pages, 'responsable de atención al cliente');
    expect(location?.page).toBe(2);
    expect(location?.boxes.map(({ top }) => top)).toEqual([0.1, 0.13]);
  });

  it('marks only the quoted part of a line', () => {
    const location = locateQuote([[run('1234567890', 0.1, 0.2, 0.5)]], '56789');
    expect(location?.boxes[0].left).toBeCloseTo(0.4);
    expect(location?.boxes[0].width).toBeCloseTo(0.25);
    expect(location?.lineStart).toBe(0.2);
  });

  it('merges the runs of the same line', () => {
    const line = [run('Gestión', 0.1, 0.1, 0.1), run('de ventas', 0.1, 0.25, 0.15)];
    const location = locateQuote([line], '«Gestión de ventas»');
    expect(location?.boxes).toHaveLength(1);
    expect(location?.boxes[0].width).toBeCloseTo(0.3);
  });

  it('returns null for invented or meaningless quotes', () => {
    const pages = [[run('Ana Pérez', 0.1)]];
    expect(locateQuote(pages, 'Premio Nobel')).toBeNull();
    expect(locateQuote(pages, '…')).toBeNull();
  });
});
