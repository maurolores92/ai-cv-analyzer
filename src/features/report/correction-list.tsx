import type { Correction } from '@/lib/analysis-schema';
import { LocateButton } from './locate-button';
import { getCorrectionId } from './marks';
import { getElementId } from './use-selection';

const PRIORITY_LABELS: Record<Correction['priority'], string> = {
  high: 'Prioridad alta',
  medium: 'Prioridad media',
  low: 'Prioridad baja',
};

export type FindingListProps = {
  /** Findings whose quote was located in the CV. */
  markedIds: Set<string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

type CorrectionListProps = FindingListProps & { corrections: Correction[] };

export function CorrectionList({
  corrections,
  markedIds,
  selectedId,
  onSelect,
}: CorrectionListProps) {
  return (
    <section aria-labelledby="corrections-title" className="space-y-4">
      <h2 id="corrections-title" className="text-2xl title">
        Correcciones
      </h2>
      <ol className="space-y-3">
        {corrections.map((correction, index) => {
          const id = getCorrectionId(index);
          return (
            <CorrectionItem
              key={id}
              id={id}
              number={index + 1}
              correction={correction}
              isSelected={id === selectedId}
              onLocate={markedIds.has(id) ? () => onSelect(id) : undefined}
            />
          );
        })}
      </ol>
    </section>
  );
}

type CorrectionItemProps = {
  id: string;
  number: number;
  correction: Correction;
  isSelected: boolean;
  onLocate?: () => void;
};

function CorrectionItem({
  id,
  number,
  correction,
  isSelected,
  onLocate,
}: CorrectionItemProps) {
  const { priority, title, advice, quote, rewrite } = correction;

  return (
    <li
      id={getElementId('report', id)}
      className={`flex scroll-my-16 gap-4 rounded-xl bg-sheet p-5 outline-2 transition-[outline-color] ${isSelected ? 'outline-pencil' : 'outline-transparent'}`}
    >
      <span
        aria-hidden
        className="grid size-7 shrink-0 place-items-center rounded-full bg-pencil text-sm font-bold text-white"
      >
        {number}
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <span className="text-sm text-muted">{PRIORITY_LABELS[priority]}</span>
        </div>
        <p>{advice}</p>
        {rewrite && <Rewrite before={quote} after={rewrite} />}
        {onLocate && <LocateButton onClick={onLocate} />}
      </div>
    </li>
  );
}

type RewriteProps = { before: string | null; after: string };

function Rewrite({ before, after }: RewriteProps) {
  return (
    <dl className="space-y-2 border-y border-rule py-3">
      {before && (
        <div>
          <dt className="text-sm text-muted">Dice</dt>
          <dd className="line-through decoration-pencil decoration-2">{before}</dd>
        </div>
      )}
      <div>
        <dt className="text-sm text-muted">Propuesta</dt>
        <dd className="font-semibold">{after}</dd>
      </div>
    </dl>
  );
}
