import type { PageViewport, PDFDocumentProxy } from 'pdfjs-dist';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import { MAX_CV_CHARS } from '@/lib/analysis-schema';
import type { TextRun } from '@/lib/locate-quote';

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export type Resume = {
  name: string;
  text: string;
  /** Positioned text of each page; index 0 is page 1. */
  pages: TextRun[][];
  proxy: PDFDocumentProxy;
};

/** An error whose message is written for the person using the app. */
export class ResumeError extends Error {}

export async function loadResume(file: File): Promise<Resume> {
  if (file.type !== 'application/pdf') {
    throw new ResumeError(
      'Ese archivo no es un PDF. Exporta tu CV como PDF y vuelve a subirlo.',
    );
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new ResumeError(
      'El archivo supera los 10 MB. Prueba con una versión más liviana.',
    );
  }

  const proxy = await openPdf(file);
  try {
    const { pages, text } = await readPages(proxy);
    assertAnalyzable(text);
    return { name: file.name, pages, text, proxy };
  } catch (error) {
    await proxy.loadingTask.destroy();
    throw error;
  }
}

function assertAnalyzable(text: string) {
  if (!text) {
    throw new ResumeError(
      'Este PDF no contiene texto, probablemente es una imagen. Los filtros automáticos tampoco podrían leerlo: expórtalo desde tu editor.',
    );
  }
  if (text.length > MAX_CV_CHARS) {
    throw new ResumeError(
      'El documento es demasiado largo para ser un CV. Prueba con otro.',
    );
  }
}

async function openPdf(file: File): Promise<PDFDocumentProxy> {
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
  GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  try {
    return await getDocument({ data: await file.arrayBuffer() }).promise;
  } catch (error) {
    const isProtected = error instanceof Error && error.name === 'PasswordException';
    throw new ResumeError(
      isProtected
        ? 'El PDF está protegido con contraseña. Quítala y vuelve a subirlo.'
        : 'No se pudo abrir el PDF. Puede que el archivo esté dañado.',
      { cause: error },
    );
  }
}

async function readPages(proxy: PDFDocumentProxy) {
  const pages: TextRun[][] = [];
  const texts: string[] = [];

  for (let number = 1; number <= proxy.numPages; number += 1) {
    const page = await proxy.getPage(number);
    const viewport = page.getViewport({ scale: 1 });
    const { items } = await page.getTextContent();
    const textItems = items.filter((item): item is TextItem => 'str' in item);

    pages.push(
      textItems
        .filter(({ str }) => str.trim() !== '')
        .map((item) => ({ text: item.str, box: getBox(item, viewport) })),
    );
    texts.push(textItems.map(({ str, hasEOL }) => str + (hasEOL ? '\n' : '')).join(''));
  }

  return { pages, text: texts.join('\n\n').trim() };
}

function getBox(item: TextItem, viewport: PageViewport): TextRun['box'] {
  const [, , , , x, baseline] = item.transform as number[];
  // PDF.js reports the font size as height; this leaves room below the baseline for the mark.
  const descent = item.height * 0.4;
  const [x1, y1] = viewport.convertToViewportPoint(x, baseline - descent) as number[];
  const [x2, y2] = viewport.convertToViewportPoint(
    x + item.width,
    baseline + item.height * 0.85,
  ) as number[];

  return {
    left: Math.min(x1, x2) / viewport.width,
    top: Math.min(y1, y2) / viewport.height,
    width: Math.abs(x2 - x1) / viewport.width,
    height: Math.abs(y2 - y1) / viewport.height,
  };
}
