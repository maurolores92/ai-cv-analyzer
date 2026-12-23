import { analysisRequestSchema } from '@/lib/analysis-schema';
import { analyzeCv } from '@/server/analyze-cv';
import { toUserMessage } from '@/server/errors';
import { createRateLimiter, getVisitorKey, tooManyRequests } from '@/server/rate-limit';

export const maxDuration = 60;

const checkRateLimit = createRateLimiter({ limit: 5, windowMs: 10 * 60_000 });

export async function POST(request: Request) {
  const body = analysisRequestSchema.safeParse(await request.json().catch(() => null));

  if (!body.success) {
    return new Response('La solicitud no es válida.', { status: 400 });
  }
  if (!process.env.GROQ_API_KEY) {
    return new Response('Falta configurar GROQ_API_KEY en el servidor.', { status: 503 });
  }

  const retryAfter = checkRateLimit(getVisitorKey(request));
  if (retryAfter) return tooManyRequests(retryAfter);

  try {
    return Response.json(await analyzeCv(body.data, request.signal));
  } catch (error) {
    if (!request.signal.aborted) console.error('CV analysis failed:', error);
    return new Response(toUserMessage(error), { status: 502 });
  }
}
