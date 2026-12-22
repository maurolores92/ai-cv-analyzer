import type { Analysis } from './analysis-schema';
import { CRITERIA, getTotalScore, toPercentage } from './score';

export function analysisToMarkdown(analysis: Analysis, fileName: string): string {
  const { verdict, scores, corrections, strengths, keywords } = analysis;

  const sections = [
    `# Análisis de ${fileName}`,
    `**Puntaje: ${getTotalScore(scores)}/100**\n\n${verdict}`,
    toList(CRITERIA.map(({ id, label }) => `${label}: ${toPercentage(scores[id])}/100`)),
    '## Correcciones',
    ...corrections.map(({ title, advice, quote, rewrite }, index) =>
      [
        `### ${index + 1}. ${title}`,
        quote && `> ${quote}`,
        advice,
        rewrite && `**Propuesta:** ${rewrite}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
    ),
    strengths.length > 0 &&
      `## Fortalezas\n\n${toList(strengths.map(({ title }) => title))}`,
    keywords.missing.length > 0 &&
      `## Palabras clave que faltan\n\n${toList(keywords.missing)}`,
  ];

  return `${sections.filter(Boolean).join('\n\n')}\n`;
}

const toList = (items: string[]) => items.map((item) => `- ${item}`).join('\n');
