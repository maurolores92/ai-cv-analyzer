import type { Criterion, Scores } from './analysis-schema';

const WEIGHTS: Record<Criterion, number> = {
  structure: 0.25,
  impact: 0.3,
  clarity: 0.2,
  relevance: 0.25,
};

export const CRITERIA: { id: Criterion; label: string }[] = [
  { id: 'structure', label: 'Estructura' },
  { id: 'impact', label: 'Logros' },
  { id: 'clarity', label: 'Claridad' },
  { id: 'relevance', label: 'Relevancia' },
];

/** The total is computed here instead of asking the model, so it always matches its parts. */
export function getTotalScore(scores: Scores): number {
  const total = CRITERIA.reduce(
    (sum, { id }) => sum + toPercentage(scores[id]) * WEIGHTS[id],
    0,
  );
  return Math.round(total);
}

export function toPercentage(score: number): number {
  return Math.round(Math.min(100, Math.max(0, score)));
}
