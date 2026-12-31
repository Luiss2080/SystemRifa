import { Link } from 'react-router-dom';
import { ArrowRight, CheckCheck } from 'lucide-react';
import { PanelCard } from './Hero.jsx';

/** Tarjeta con unas pocas filas y un enlace al módulo. Cada fila es `{ id, titulo, detalle, extra, to, icon }`. */
export function ListaCorta({ filas, vacio, enlace, ...tarjeta }) {
  return (
    <PanelCard {...tarjeta}>
      {filas.length === 0 ? (
        <p className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center text-sm text-tinta/70">
          <span className="flex size-11 items-center justify-center rounded-full bg-(--acento) text-(--sobre-acento)">
            <CheckCheck className="size-5" aria-hidden="true" />
          </span>
          {vacio}
        </p>
      ) : (
        <ul className="escalonado flex-1 space-y-2">
          {filas.map(({ id, titulo, detalle, extra, to, icon: Icono }) => (
            <li key={id}>
              <Link
                to={to}
                className="group flex items-center gap-3 rounded-xl bg-(--acento)/8 p-2.5 transition hover:translate-x-1 hover:bg-(--acento)/18"
              >
                {Icono && (
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-(--acento-texto) shadow-sm">
                    <Icono className="size-4" aria-hidden="true" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm leading-tight font-extrabold">{titulo}</span>
                  <span className="line-clamp-2 text-xs text-tinta/70">{detalle}</span>
                </span>
                <span className="shrink-0 text-sm font-extrabold tabular-nums">{extra}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link
        to={enlace.to}
        className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-tinta/10 py-2 text-xs font-extrabold text-(--acento-texto) transition hover:border-(--acento) hover:bg-(--acento) hover:text-(--sobre-acento)"
      >
        {enlace.texto} <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </PanelCard>
  );
}
