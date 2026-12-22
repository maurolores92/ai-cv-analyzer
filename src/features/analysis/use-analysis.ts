import { useRef, useState } from 'react';
import type { Analysis } from '@/lib/analysis-schema';
import { loadResume, ResumeError, type Resume } from '@/features/resume/load-resume';
import { AnalysisError, requestAnalysis } from './request-analysis';

type AnalysisState =
  | { status: 'idle'; error?: string }
  | { status: 'working' }
  | { status: 'done'; resume: Resume; analysis: Analysis };

export function useAnalysis() {
  const [state, setState] = useState<AnalysisState>({ status: 'idle' });
  const controller = useRef<AbortController>(null);

  async function analyze(file: File, jobOffer: string) {
    const { signal } = (controller.current = new AbortController());
    let resume: Resume | undefined;
    setState({ status: 'working' });

    try {
      resume = await loadResume(file);
      const analysis = await requestAnalysis({ cv: resume.text, jobOffer }, signal);
      setState({ status: 'done', resume, analysis });
    } catch (error) {
      void resume?.proxy.loadingTask.destroy();
      setState({ status: 'idle', error: signal.aborted ? undefined : toMessage(error) });
    }
  }

  function cancel() {
    controller.current?.abort();
  }

  function reset() {
    if (state.status === 'done') void state.resume.proxy.loadingTask.destroy();
    setState({ status: 'idle' });
  }

  return { state, analyze, cancel, reset };
}

function toMessage(error: unknown): string {
  if (error instanceof ResumeError || error instanceof AnalysisError)
    return error.message;
  if (error instanceof TypeError) {
    return 'No hay conexión con el servidor. Revisa tu red y vuelve a intentarlo.';
  }
  return 'No se pudo completar el análisis. Vuelve a intentarlo.';
}
