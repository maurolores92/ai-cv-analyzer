import { Check, Copy, Download } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/button';
import type { Analysis } from '@/lib/analysis-schema';
import { analysisToMarkdown } from '@/lib/analysis-to-markdown';

const FEEDBACK_MS = 2_000;

type ReportExportProps = { analysis: Analysis; fileName: string };

export function ReportExport({ analysis, fileName }: ReportExportProps) {
  const text = analysisToMarkdown(analysis, fileName);
  const [copyLabel, setCopyLabel] = useState('Copiar informe');

  async function copy() {
    const wasCopied = await navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    );
    setCopyLabel(wasCopied ? 'Copiado' : 'No se pudo copiar');
    setTimeout(() => setCopyLabel('Copiar informe'), FEEDBACK_MS);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={copy}>
        {copyLabel === 'Copiado' ? (
          <Check className="size-4" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
        <span aria-live="polite">{copyLabel}</span>
      </Button>
      <Button onClick={() => downloadMarkdown(text, fileName)}>
        <Download className="size-4" aria-hidden /> Descargar .md
      </Button>
    </div>
  );
}

function downloadMarkdown(text: string, fileName: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileName.replace(/\.pdf$/i, '')} - análisis.md`;
  link.click();
  URL.revokeObjectURL(url);
}
