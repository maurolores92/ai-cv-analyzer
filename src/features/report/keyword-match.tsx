import type { Analysis } from '@/lib/analysis-schema';

type KeywordMatchProps = { keywords: Analysis['keywords'] };

export function KeywordMatch({ keywords: { present, missing } }: KeywordMatchProps) {
  const total = present.length + missing.length;
  if (total === 0) return null;

  return (
    <section aria-labelledby="keywords-title" className="space-y-4">
      <h2 id="keywords-title" className="text-2xl title">
        Palabras clave de la oferta
      </h2>
      <div className="space-y-5 rounded-xl bg-sheet p-5">
        <p>
          Tu CV menciona <strong>{present.length}</strong> de <strong>{total}</strong>.
          Añade las que faltan solo si de verdad tienes esa experiencia.
        </p>
        <KeywordGroup
          title="Faltan"
          keywords={missing}
          className="border-danger text-danger"
        />
        <KeywordGroup title="Ya aparecen" keywords={present} className="border-rule" />
      </div>
    </section>
  );
}

type KeywordGroupProps = { title: string; keywords: string[]; className: string };

function KeywordGroup({ title, keywords, className }: KeywordGroupProps) {
  if (keywords.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {keywords.map((keyword) => (
          <li
            key={keyword}
            className={`rounded-md border px-2.5 py-1 text-sm ${className}`}
          >
            {keyword}
          </li>
        ))}
      </ul>
    </div>
  );
}
