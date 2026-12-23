import { groq, type GroqLanguageModelChatOptions } from '@ai-sdk/groq';
import { generateText, Output } from 'ai';
import {
  analysisSchema,
  type Analysis,
  type AnalysisRequest,
} from '@/lib/analysis-schema';
import { blankInventedFigures } from './invented-figures';
import { ANALYSIS_INSTRUCTIONS, buildAnalysisPrompt } from './prompts';

const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const MAX_OUTPUT_TOKENS = 3_500;

export async function analyzeCv(
  request: AnalysisRequest,
  abortSignal: AbortSignal,
): Promise<Analysis> {
  const { output } = await generateText({
    model: groq(process.env.GROQ_MODEL || DEFAULT_MODEL),
    instructions: ANALYSIS_INSTRUCTIONS,
    prompt: buildAnalysisPrompt(request),
    output: Output.object({ schema: analysisSchema, name: 'cv_analysis' }),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    temperature: 0.2,
    abortSignal,
    providerOptions: {
      groq: { reasoningEffort: 'low' } satisfies GroqLanguageModelChatOptions,
    },
  });

  return {
    ...output,
    corrections: output.corrections.map((correction) => ({
      ...correction,
      rewrite: correction.rewrite && blankInventedFigures(correction.rewrite, request.cv),
    })),
  };
}
