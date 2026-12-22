'use client';

import { Landing } from '@/features/landing/landing';
import { Report } from '@/features/report/report';
import { useAnalysis } from './use-analysis';

export function CvAnalyzer() {
  const { state, analyze, cancel, reset } = useAnalysis();

  if (state.status === 'done') {
    return <Report resume={state.resume} analysis={state.analysis} onReset={reset} />;
  }

  return (
    <Landing
      isWorking={state.status === 'working'}
      error={state.status === 'idle' ? state.error : undefined}
      onAnalyze={analyze}
      onCancel={cancel}
    />
  );
}
