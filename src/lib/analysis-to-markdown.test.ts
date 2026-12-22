import { describe, expect, it } from 'vitest';
import type { Analysis } from './analysis-schema';
import { analysisToMarkdown } from './analysis-to-markdown';

const analysis: Analysis = {
  verdict: 'Buen comienzo.',
  scores: { structure: 80, impact: 80, clarity: 80, relevance: 80 },
  corrections: [
    {
      priority: 'high',
      title: 'Faltan cifras',
      advice: 'Añade resultados.',
      quote: 'Mejoré las ventas',
      rewrite: 'Aumenté las ventas un [X %]',
    },
    {
      priority: 'low',
      title: 'Falta LinkedIn',
      advice: 'Inclúyelo.',
      quote: null,
      rewrite: null,
    },
  ],
  strengths: [],
  keywords: { present: [], missing: ['SQL'] },
};

describe('analysisToMarkdown', () => {
  const markdown = analysisToMarkdown(analysis, 'cv.pdf');

  it('includes the score, the corrections and the missing keywords', () => {
    expect(markdown).toContain('**Puntaje: 80/100**');
    expect(markdown).toContain('> Mejoré las ventas');
    expect(markdown).toContain('**Propuesta:** Aumenté las ventas un [X %]');
    expect(markdown).toContain('- SQL');
  });

  it('omits empty sections and values', () => {
    expect(markdown).not.toContain('## Fortalezas');
    expect(markdown).not.toMatch(/null|false|undefined/);
  });
});
