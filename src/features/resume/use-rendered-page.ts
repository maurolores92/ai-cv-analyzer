import type { PDFDocumentProxy } from 'pdfjs-dist';
import { useEffect, useRef, useState } from 'react';

const RENDER_WIDTH = 1400;

/** Draws a PDF page on the canvas that receives the returned ref. */
export function useRenderedPage(proxy: PDFDocumentProxy, pageNumber: number) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    let cancelRender = () => {};

    async function render() {
      const page = await proxy.getPage(pageNumber);
      const canvas = canvasRef.current;
      if (!isCurrent || !canvas) return;

      const scale = RENDER_WIDTH / page.getViewport({ scale: 1 }).width;
      const viewport = page.getViewport({ scale });
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const task = page.render({ canvas, viewport });
      cancelRender = () => task.cancel();
      await task.promise;
    }

    render().catch(() => {
      // Unmounting cancels the render, which also rejects.
      if (isCurrent) setHasError(true);
    });

    return () => {
      isCurrent = false;
      cancelRender();
    };
  }, [proxy, pageNumber]);

  return { canvasRef, hasError };
}
