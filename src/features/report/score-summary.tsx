import type { Analysis } from '@/lib/analysis-schema';
import { CRITERIA, getTotalScore, toPercentage } from '@/lib/score';

type ScoreSummaryProps = { analysis: Analysis };

export function ScoreSummary({ analysis: { scores, verdict } }: ScoreSummaryProps) {
  return (
    <section aria-label="Puntaje" className="rounded-xl bg-sheet p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <p className="text-7xl leading-none title tabular-nums">
          {getTotalScore(scores)}
          <span className="text-2xl font-medium tracking-normal text-muted">/100</span>
        </p>
        <p className="min-w-64 flex-1 text-lg">{verdict}</p>
      </div>
      <dl className="grid gap-x-8 gap-y-4 pt-8 sm:grid-cols-2">
        {CRITERIA.map(({ id, label }) => (
          <ScoreBar key={id} label={label} value={toPercentage(scores[id])} />
        ))}
      </dl>
    </section>
  );
}

type ScoreBarProps = { label: string; value: number };

function ScoreBar({ label, value }: ScoreBarProps) {
  return (
    <div>
      <div className="flex justify-between text-sm font-medium">
        <dt>{label}</dt>
        <dd className="tabular-nums">{value}</dd>
      </div>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-rule">
        <div className="h-full rounded-full bg-action" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
