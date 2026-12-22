import type { ReactNode } from 'react';

/** A fragment of the sample CV with the kind of marks and notes that a report contains. */
export function CorrectedSpecimen() {
  return (
    <figure aria-label="Ejemplo de un CV corregido" className="space-y-4">
      <div className="space-y-6 rounded-sm bg-white px-10 py-9 text-paper-ink shadow-2xl shadow-black/30 sm:px-14">
        <div>
          <p className="text-2xl font-bold">Lucía Ferrer</p>
          <p className="text-sm">Encargada de tienda</p>
        </div>
        <div className="space-y-2 text-[0.9375rem] leading-relaxed">
          <p className="border-b border-black/20 pb-1 font-bold">Experiencia</p>
          <p className="font-semibold">Encargada, Casa Olmo (2021 a 2025)</p>
          <p className="relative">
            <PencilNumber>1</PencilNumber>
            <PencilMark>Responsable de mejorar las ventas de la tienda</PencilMark> y de
            coordinar al equipo.
          </p>
          <p className="relative">
            <PencilNumber>2</PencilNumber>
            Control de inventario con{' '}
            <PencilMark>diversas herramientas informáticas.</PencilMark>
          </p>
        </div>
      </div>
      <figcaption className="rounded-xl bg-sheet p-5">
        <p className="font-bold">1. Un resultado sin cifras</p>
        <p className="pt-1 text-muted">
          Cuenta qué lograste, no de qué te encargabas:{' '}
          <span className="font-medium text-ink">
            «Aumenté las ventas de la tienda un [X %] en [periodo]».
          </span>
        </p>
      </figcaption>
    </figure>
  );
}

function PencilMark({ children }: { children: ReactNode }) {
  return (
    <span className="border-b-2 border-pencil bg-pencil/10 box-decoration-clone">
      {children}
    </span>
  );
}

function PencilNumber({ children }: { children: ReactNode }) {
  return (
    <span className="absolute top-0.5 -left-8 grid size-5 place-items-center rounded-full bg-pencil text-xs font-bold text-white">
      {children}
    </span>
  );
}
