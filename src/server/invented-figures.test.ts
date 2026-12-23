import { describe, expect, it } from 'vitest';
import { blankInventedFigures } from './invented-figures';

describe('blankInventedFigures', () => {
  it('blanks figures that are not in the CV', () => {
    expect(blankInventedFigures('Aumenté las ventas un 30 %', 'Mejoré las ventas')).toBe(
      'Aumenté las ventas un [X] %',
    );
  });

  it('keeps the figures the CV already states', () => {
    const cv = 'Casa Olmo (2021 a 2025), equipo de 6 personas';
    expect(blankInventedFigures('Lideré a 6 personas (01/2021 – 12/2025)', cv)).toBe(
      'Lideré a 6 personas ([X]/2021 – [X]/2025)',
    );
  });

  it('leaves placeholders and names with digits alone', () => {
    const rewrite = 'Usé [herramienta 1] y HTML5 con inglés [de A1 a C2]';
    expect(blankInventedFigures(rewrite, 'Usé varias herramientas')).toBe(rewrite);
  });
});
