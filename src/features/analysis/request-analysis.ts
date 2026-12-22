import {
  analysisSchema,
  type Analysis,
  type AnalysisRequest,
} from '@/lib/analysis-schema';

/** Carries the message sent by the API, which is already written for the user. */
export class AnalysisError extends Error {}

export async function requestAnalysis(
  request: AnalysisRequest,
  signal: AbortSignal,
): Promise<Analysis> {
  const response = await fetch('/api/analysis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) throw new AnalysisError(await response.text());
  return analysisSchema.parse(await response.json());
}
