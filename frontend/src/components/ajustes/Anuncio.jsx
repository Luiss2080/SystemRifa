import { Link } from 'react-router-dom';
import { ArrowRight, Megaphone, X } from 'lucide-react';

const FONDO = {
  verde: 'bg-verde text-tinta',
  ambar: 'bg-ambar text-tinta',
  petroleo: 'bg-petroleo text-white',
};

/** Barra de anuncio. La usan la web y la vista previa de Ajustes. */
export function Anuncio({ texto, enlace, boton, color, onCerrar }) {
  return (
    <aside
      aria-label="Anuncio"
      className={`relative isolate animate-aparecer overflow-hidden ${FONDO[color] ?? FONDO.verde}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 -z-10 w-1/3 animate-luz bg-linear-to-r from-transparent via-white/30 to-transparent motion-reduce:hidden"
      />
      <div className="mx-auto flex min-h-11 max-w-7xl items-center gap-3 px-4 py-1.5 lg:px-8">
        <Megaphone className="size-4.5 shrink-0 -rotate-12 max-sm:hidden" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-sm font-bold wrap-anywhere sm:text-center">
          {texto}
          {enlace && (
            <Link
              to={enlace}
              className="group ml-2.5 inline-flex items-center gap-1 rounded-full bg-white px-3 py-0.5 text-xs font-extrabold whitespace-nowrap text-tinta transition hover:-translate-y-0.5 hover:shadow-md"
            >
              {boton || 'Ver más'}
              <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          )}
        </p>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar el anuncio"
          className="flex size-8 shrink-0 items-center justify-center rounded-full transition duration-300 hover:rotate-90 hover:bg-white/25"
        >
          <X className="size-4" />
        </button>
      </div>
    </aside>
  );
}
