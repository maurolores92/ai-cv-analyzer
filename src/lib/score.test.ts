import { describe, expect, it } from 'vitest';
import { getTotalScore, toPercentage } from './score';

describe('getTotalScore', () => {
  it('weighs each criterion', () => {
    const scores = { structure: 80, impact: 40, clarity: 60, relevance: 70 };
    expect(getTotalScore(scores)).toBe(62);
  });

  it('goes from 0 to 100 even with scores out of range', () => {
    const all = (value: number) => ({
      structure: value,
      impact: value,
      clarity: value,
      relevance: value,
    });
    expect(getTotalScore(all(250))).toBe(100);
    expect(getTotalScore(all(-5))).toBe(0);
  });
});

describe('toPercentage', () => {
  it('rounds decimals', () => {
    expect(toPercentage(72.6)).toBe(73);
  });
});
