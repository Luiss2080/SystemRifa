import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, HeartHandshake, PackageCheck, PackageOpen } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearFechaCorta } from '../../utils/format.js';

const ACENTOS = ['acento-ambar', 'acento-petroleo', 'acento-verde'];

/** Resultado de un sorteo: número ganador, premio y alias de quien ganó. */
export function TarjetaSorteo({ sorteo, turno = 0 }) {
  const { rifaId, nombreRifa, causa, fechaSorteo, numeroGanadorPrincipal, ganador, premioPrincipal } =
    sorteo;
  const Dibujo = dibujoPremio(premioPrincipal?.nombre);
  const entregado = premioPrincipal?.reclamado;

  return (
    <article
      className={`inclina brillo group flex overflow-hidden rounded-3xl border border-tinta/10 bg-white shadow-lg shadow-tinta/10 hover:-translate-y-1 hover:shadow-2xl ${ACENTOS[turno % 3]}`}
    >
      <div className="relative flex w-32 shrink-0 flex-col items-center justify-center gap-1 bg-(--acento) p-3 text-center text-(--sobre-acento) sm:w-40">
        <span className="text-[11px] font-extrabold tracking-wider uppercase">Ganó el</span>
        <span className="flex size-20 items-center justify-center rounded-full bg-white font-titulo text-3xl font-extrabold text-tinta tabular-nums shadow-xl shadow-tinta/20 transition duration-700 group-hover:rotate-[360deg]">
          {numeroGanadorPrincipal ?? '—'}
        </span>
        {ganador && <span className="max-w-full text-xs/4 font-extrabold wrap-anywhere">@{ganador.alias}</span>}
        <span
          className="absolute inset-y-3 -right-px border-r-2 border-dashed border-white/70"
          aria-hidden="true"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-center p-4 text-center">
        <div className="flex flex-col items-center gap-1.5">
          <Dibujo className="size-7 shrink-0 transition duration-300 group-hover:scale-125 group-hover:-rotate-6 text-(--acento-texto)" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-extrabold">{premioPrincipal?.nombre || nombreRifa}</h3>
            <p className="line-clamp-1 text-xs text-tinta/70">{nombreRifa}</p>
          </div>
        </div>
        <ul className="mt-3 space-y-1.5 text-xs font-semibold text-tinta/75">
          {causa && (
            <li className="flex items-center justify-center gap-1.5">
              <HeartHandshake className="size-3.5 shrink-0 text-(--acento-texto)" /> {causa.nombre}
            </li>
          )}
          <li className="flex items-center justify-center gap-1.5">
            <CalendarCheck className="size-3.5 shrink-0 text-(--acento-texto)" />
            {formatearFechaCorta(fechaSorteo)}
          </li>
          <li className="flex items-center justify-center gap-1.5">
            {entregado ? (
              <PackageCheck className="size-3.5 shrink-0 text-(--acento-texto)" />
            ) : (
              <PackageOpen className="size-3.5 shrink-0 text-(--acento-texto)" />
            )}
            {entregado ? 'Premio entregado' : 'Entrega en curso'}
          </li>
        </ul>
        <Link
          to={`/rifas/${rifaId}/resultado`}
          className="mt-auto flex items-center gap-1.5 pt-3 text-sm font-extrabold text-(--acento-texto) [&>svg]:transition hover:[&>svg]:translate-x-1"
        >
          Ver el resultado <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
