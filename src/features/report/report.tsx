import { useMemo } from 'react';
import { Button } from '@/components/button';
import { Container } from '@/components/container';
import type { Resume } from '@/features/resume/load-resume';
import type { Analysis } from '@/lib/analysis-schema';
import { AnnotatedResume } from './annotated-resume';
import { CorrectionList } from './correction-list';
import { KeywordMatch } from './keyword-match';
import { createMarks } from './marks';
import { ReportExport } from './report-export';
import { ScoreSummary } from './score-summary';
import { StrengthList } from './strength-list';
import { useSelection, type View } from './use-selection';

type ReportProps = { resume: Resume; analysis: Analysis; onReset: () => void };

export function Report({ resume, analysis, onReset }: ReportProps) {
  const marks = useMemo(
    () => createMarks(analysis, resume.pages),
    [analysis, resume.pages],
  );
  const markedIds = useMemo(() => new Set(marks.map(({ id }) => id)), [marks]);
  const { view, selectedId, reveal, openView } = useSelection();
  const findingProps = {
    markedIds,
    selectedId,
    onSelect: (id: string) => reveal('resume', id),
  };

  return (
    <Container className="space-y-6 pt-2 pb-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="truncate text-lg font-semibold" title={resume.name}>
          {resume.name}
        </h1>
        <Button onClick={onReset}>Analizar otro CV</Button>
      </div>

      <ViewSwitch value={view} onChange={openView} />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div
          className={`lg:sticky lg:top-4 lg:block lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto ${view === 'resume' ? '' : 'hidden'}`}
        >
          <AnnotatedResume
            resume={resume}
            marks={marks}
            selectedId={selectedId}
            onSelect={(id) => reveal('report', id)}
          />
        </div>

        <div className={`space-y-10 lg:block ${view === 'report' ? '' : 'hidden'}`}>
          <ScoreSummary analysis={analysis} />
          <CorrectionList corrections={analysis.corrections} {...findingProps} />
          <KeywordMatch keywords={analysis.keywords} />
          <StrengthList strengths={analysis.strengths} {...findingProps} />
          <ReportExport analysis={analysis} fileName={resume.name} />
        </div>
      </div>
    </Container>
  );
}

const VIEWS: { id: View; label: string }[] = [
  { id: 'report', label: 'Informe' },
  { id: 'resume', label: 'CV corregido' },
];

type ViewSwitchProps = { value: View; onChange: (view: View) => void };

function ViewSwitch({ value, onChange }: ViewSwitchProps) {
  return (
    <div
      role="group"
      aria-label="Vista"
      className="sticky top-0 z-10 flex gap-6 border-b border-rule bg-desk lg:hidden"
    >
      {VIEWS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className="-mb-px min-h-12 border-b-2 border-transparent font-semibold text-muted aria-pressed:border-action aria-pressed:text-ink"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
