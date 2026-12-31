import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { colorPanel } from './colores.js';

const MAXIMO = 8;

/** Módulos de la persona en tarjetas, con los casos por atender. */
export function Accesos({ secciones, contadores }) {
  const modulos = secciones
    .flatMap(({ color, modulos: lista }) => lista.map((m) => ({ ...m, color })))
    .filter(({ to }) => to !== '/panel')
    .slice(0, MAXIMO);

  return (
    <nav aria-label="Accesos directos">
      <ul className="escalonado grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {modulos.map(({ to, texto, detalle, icono: Icono, color, contador }) => {
          const tono = colorPanel(color);
          const cifra = contadores[contador];
          return (
            <li key={to}>
              <Link
                to={to}
                className={`group flex h-full items-center gap-2.5 rounded-2xl border border-tinta/10 bg-white p-2.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-(--acento) hover:shadow-lg ${tono.acento}`}
              >
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${tono.icono}`}
                >
                  <Icono className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] leading-tight font-extrabold">{texto}</span>
                  <span className="line-clamp-2 text-xs leading-tight text-tinta/70 max-sm:hidden">{detalle}</span>
                </span>
                {cifra ? (
                  <span className="rounded-full bg-ambar px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                    {cifra}
                  </span>
                ) : (
                  <ArrowUpRight
                    className="size-4 shrink-0 text-tinta/40 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--acento-texto) max-sm:hidden"
                    aria-hidden="true"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
