import { z } from 'zod';

/** Together they keep a request within the per-minute token limit of Groq's free tier. */
export const MAX_CV_CHARS = 15_000;
export const MAX_JOB_OFFER_CHARS = 4_000;

export const analysisRequestSchema = z.object({
  cv: z.string().trim().min(1).max(MAX_CV_CHARS),
  jobOffer: z.string().trim().max(MAX_JOB_OFFER_CHARS),
});

/**
 * Doubles as the JSON schema that constrains the model, so every field is required:
 * Groq's strict mode does not accept optional ones.
 */
export const analysisSchema = z.object({
  verdict: z.string().describe('Impresión general del CV en 2 frases como máximo'),
  scores: z.object({
    structure: z.number().describe('Orden, secciones y datos de contacto, de 0 a 100'),
    impact: z.number().describe('Logros concretos y medibles, de 0 a 100'),
    clarity: z.number().describe('Redacción, precisión y ortografía, de 0 a 100'),
    relevance: z
      .number()
      .describe('Ajuste a la oferta, o al puesto que sugiere el CV, de 0 a 100'),
  }),
  corrections: z.array(
    z.object({
      priority: z.enum(['high', 'medium', 'low']),
      title: z.string().describe('El problema en menos de 8 palabras'),
      advice: z.string().describe('Por qué importa y cómo resolverlo, en 1 o 2 frases'),
      quote: z
        .string()
        .nullable()
        .describe(
          'Fragmento literal del CV, de 3 a 15 palabras. null si falta algo en el CV',
        ),
      rewrite: z
        .string()
        .nullable()
        .describe(
          'Texto que reemplaza el fragmento citado, solo con datos del CV y huecos entre corchetes para lo que falte. null si no aplica',
        ),
    }),
  ),
  strengths: z.array(
    z.object({
      title: z.string().describe('La fortaleza en menos de 8 palabras'),
      quote: z.string().nullable().describe('Fragmento literal del CV que la demuestra'),
    }),
  ),
  keywords: z.object({
    present: z.array(z.string()).describe('Términos de la oferta que aparecen en el CV'),
    missing: z
      .array(z.string())
      .describe('Términos de la oferta que no aparecen en el CV'),
  }),
});

export type AnalysisRequest = z.infer<typeof analysisRequestSchema>;
export type Analysis = z.infer<typeof analysisSchema>;
export type Correction = Analysis['corrections'][number];
export type Scores = Analysis['scores'];
export type Criterion = keyof Scores;
