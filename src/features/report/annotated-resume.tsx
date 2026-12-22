import type { Resume } from '@/features/resume/load-resume';
import { useRenderedPage } from '@/features/resume/use-rendered-page';
import type { Box } from '@/lib/locate-quote';
import type { Mark } from './marks';
import { getElementId } from './use-selection';

const KIND_STYLES = {
  correction: {
    badge: 'bg-pencil',
    line: 'border-pencil bg-pencil/10',
    selectedLine: 'border-pencil bg-pencil/30',
  },
  strength: {
    badge: 'bg-approve',
    line: 'border-approve bg-approve/10',
    selectedLine: 'border-approve bg-approve/30',
  },
};

type MarkSelectionProps = {
  marks: Mark[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

type AnnotatedResumeProps = MarkSelectionProps & { resume: Resume };

export function AnnotatedResume({ resume, marks, ...selection }: AnnotatedResumeProps) {
  return (
    <section aria-label="CV corregido" className="space-y-4">
      {resume.pages.map((_, index) => (
        <AnnotatedPage
          key={index}
          proxy={resume.proxy}
          number={index + 1}
          marks={marks.filter(({ page }) => page === index + 1)}
          {...selection}
        />
      ))}
    </section>
  );
}

type AnnotatedPageProps = MarkSelectionProps & { proxy: Resume['proxy']; number: number };

function AnnotatedPage({
  proxy,
  number,
  marks,
  selectedId,
  onSelect,
}: AnnotatedPageProps) {
  const { canvasRef, hasError } = useRenderedPage(proxy, number);

  return (
    <div className="@container relative overflow-hidden rounded-sm bg-white">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Página ${number} del CV`}
        className="block h-auto w-full"
      />
      {hasError && <p className="p-6 text-pencil">No se pudo mostrar esta página.</p>}
      {marks.map((mark) => (
        <MarkOverlay
          key={mark.id}
          mark={mark}
          isSelected={mark.id === selectedId}
          onSelect={() => onSelect(mark.id)}
        />
      ))}
    </div>
  );
}

type MarkOverlayProps = { mark: Mark; isSelected: boolean; onSelect: () => void };

function MarkOverlay({ mark, isSelected, onSelect }: MarkOverlayProps) {
  const styles = KIND_STYLES[mark.kind];
  const [firstBox] = mark.boxes;

  return (
    <>
      {mark.boxes.map((box, index) => (
        <div
          key={index}
          onClick={onSelect}
          style={toStyle(box)}
          className={`absolute cursor-pointer border-b-2 transition-colors ${isSelected ? styles.selectedLine : styles.line}`}
        />
      ))}
      <button
        id={getElementId('resume', mark.id)}
        type="button"
        onClick={onSelect}
        aria-label={`${mark.kind === 'correction' ? `Corrección ${mark.label}` : 'Fortaleza'}: ${mark.title}`}
        style={{ top: toPercent(firstBox.top), left: toPercent(mark.lineStart) }}
        className={`absolute -ml-[4cqw] grid size-[3.2cqw] scroll-my-24 place-items-center rounded-full text-[2cqw] leading-none font-bold text-white transition-transform ${styles.badge} ${isSelected ? 'scale-125' : ''}`}
      >
        {mark.label}
      </button>
    </>
  );
}

const toPercent = (fraction: number) => `${fraction * 100}%`;

const toStyle = ({ left, top, width, height }: Box) => ({
  left: toPercent(left),
  top: toPercent(top),
  width: toPercent(width),
  height: toPercent(height),
});
