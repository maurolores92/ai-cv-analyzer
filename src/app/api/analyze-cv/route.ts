import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'El texto del CV es requerido' }, { status: 400 });
    }

    const systemPrompt = `Eres un Recruiter / Talent Acquisition Specialist experto.
Tu tarea es leer el siguiente currículum (texto extraído de un PDF) y evaluarlo de manera estructurada.

Debes devolver SIEMPRE el resultado en formato Markdown, estructurado exactamente con estas secciones:

### ✅ Aciertos (Lo que está correcto)
Menciona las fortalezas del CV: claridad, uso de palabras clave, impacto de los logros, etc.

### ❌ Carencias (Lo que falta)
Menciona debilidades críticas: falta de métricas/números, datos de contacto, lagunas temporales, secciones omitidas, etc.

### 💡 Sugerencias de mejora
Da consejos accionables y concretos para que el candidato mejore y destaque su currículum.

**Puntaje General del CV:** [X]/100
(Otorga un puntaje realista basado en tu criterio profesional, al final del reporte).

No incluyas introducciones como "Aquí tienes el análisis", ve directo a los subtítulos.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Currículum a evaluar:\n\n${text}` },
        ],
        temperature: 0.3,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Error en la API de Groq');
    }

    const analysis = data.choices[0].message.content;

    return NextResponse.json({
      analysis,
    });

  } catch (error: any) {
    console.error('Error al analizar CV:', error);
    return NextResponse.json(
      { error: error.message || 'Error interno del servidor al procesar el análisis' },
      { status: 500 }
    );
  }
}
