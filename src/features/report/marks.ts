import type { Analysis } from '@/lib/analysis-schema';
import { locateQuote, type QuoteLocation, type TextRun } from '@/lib/locate-quote';

export type Mark = QuoteLocation & {
  id: string;
  kind: 'correction' | 'strength';
  label: string;
  title: string;
};

export const getCorrectionId = (index: number) => `correction-${index + 1}`;
export const getStrengthId = (index: number) => `strength-${index + 1}`;

/** Locates every quoted finding in the CV. Quotes that are not in it get no mark. */
export function createMarks(analysis: Analysis, pages: TextRun[][]): Mark[] {
  const candidates = [
    ...analysis.corrections.map(({ quote, title }, index) => ({
      id: getCorrectionId(index),
      kind: 'correction' as const,
      label: String(index + 1),
      title,
      quote,
    })),
    ...analysis.strengths.map(({ quote, title }, index) => ({
      id: getStrengthId(index),
      kind: 'strength' as const,
      label: '✓',
      title,
      quote,
    })),
  ];

  return candidates.flatMap(({ quote, ...mark }) => {
    const location = quote ? locateQuote(pages, quote) : null;
    return location ? [{ ...mark, ...location }] : [];
  });
}
