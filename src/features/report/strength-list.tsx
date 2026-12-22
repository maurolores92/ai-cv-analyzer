import { Check } from 'lucide-react';
import type { Analysis } from '@/lib/analysis-schema';
import type { FindingListProps } from './correction-list';
import { LocateButton } from './locate-button';
import { getStrengthId } from './marks';
import { getElementId } from './use-selection';

type StrengthListProps = FindingListProps & { strengths: Analysis['strengths'] };

export function StrengthList({
  strengths,
  markedIds,
  selectedId,
  onSelect,
}: StrengthListProps) {
  if (strengths.length === 0) return null;

  return (
    <section aria-labelledby="strengths-title" className="space-y-4">
      <h2 id="strengths-title" className="text-2xl title">
        Lo que ya funciona
      </h2>
      <ul className="divide-y divide-rule rounded-xl bg-sheet px-5">
        {strengths.map(({ title }, index) => {
          const id = getStrengthId(index);
          return (
            <li
              key={id}
              id={getElementId('report', id)}
              className={`flex scroll-my-16 items-center gap-3 py-3.5 ${id === selectedId ? 'font-bold' : ''}`}
            >
              <Check className="size-5 shrink-0 text-action" aria-hidden />
              <span className="flex-1">{title}</span>
              {markedIds.has(id) && <LocateButton onClick={() => onSelect(id)} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
