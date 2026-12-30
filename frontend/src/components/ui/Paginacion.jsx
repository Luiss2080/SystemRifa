import { ChevronLeft, ChevronRight } from 'lucide-react';

const BOTON =
  'flex h-9 min-w-9 items-center justify-center rounded-xl border border-tinta/15 bg-white px-2.5 text-xs font-bold tabular-nums transition hover:-translate-y-0.5 hover:border-(--acento) disabled:pointer-events-none disabled:opacity-35 aria-[current=page]:border-(--acento) aria-[current=page]:bg-(--acento) aria-[current=page]:text-(--sobre-acento)';

/** Páginas visibles: la primera, la última y las cercanas a la actual; 0 marca un salto. */
function paginasVisibles(actual, total) {
  const cercanas = Array.from({ length: total }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === total || Math.abs(p - actual) <= 1
  );
  return cercanas.flatMap((p, i) => (i && p - cercanas[i - 1] > 1 ? [0, p] : [p]));
}

export function PaginationCard({
  page = 1,
  totalPages = 1,
  total = 0,
  showingFrom = 0,
  showingTo = 0,
  onPageChange,
  itemLabel = 'registros',
  className = '',
}) {
  if (!onPageChange || total === 0) return null;

  return (
    <nav
      aria-label="Paginación"
      className={`flex flex-wrap items-center justify-between gap-3 border-t border-tinta/10 bg-nube px-4 py-3 max-sm:justify-center ${className}`}
    >
      <p className="text-xs text-tinta/70">
        Mostrando{' '}
        <strong className="text-tinta tabular-nums">
          {showingFrom}–{showingTo}
        </strong>{' '}
        de <strong className="text-tinta tabular-nums">{total}</strong> {itemLabel}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Página anterior"
          className={BOTON}
        >
          <ChevronLeft className="size-4" />
        </button>
        {paginasVisibles(page, totalPages).map((p, i) =>
          p ? (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={BOTON}
            >
              {p}
            </button>
          ) : (
            <span key={`salto-${i}`} className="px-0.5 text-xs text-tinta/50">
              …
            </span>
          )
        )}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Página siguiente"
          className={BOTON}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  );
}
