import { Link } from 'react-router-dom';
import { ArrowRight, Ticket } from 'lucide-react';
import { fotoCausa } from '../../datos/fotos.js';
import { temaCausa } from '../../datos/causas.js';
import { aCentavos, formatearBs } from '../../utils/format.js';

/** Causa solidaria con su meta y lo recaudado con pagos verificados. */
export function TarjetaCausa({ causa }) {
  const { causaId, nombre, descripcion, meta, recaudado, rifasCount = 0 } = causa;
  const { id, texto, icono: Icono, acento } = temaCausa(causa);
  const centavosMeta = aCentavos(meta);
  const avance = centavosMeta ? Math.min(100, (aCentavos(recaudado) / centavosMeta) * 100) : 0;

  return (
    <article
      className={`inclina group flex flex-col text-center overflow-hidden rounded-3xl border border-b-4 border-tinta/10 border-b-(--acento) bg-white shadow-lg shadow-tinta/10 hover:-translate-y-1.5 hover:shadow-2xl ${acento}`}
    >
      <Link
        to={`/causas/${causaId}`}
        className="relative block h-40 shrink-0 overflow-hidden bg-(--acento)"
      >
        <img
          src={fotoCausa(id)}
          alt=""
          loading="lazy"
          className="size-full object-cover transition duration-700 group-hover:scale-110"
        />
        <span
          className="absolute inset-0 bg-linear-to-t from-tinta/80 via-tinta/10 to-transparent"
          aria-hidden="true"
        />
        <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-(--acento) px-3 py-1 text-xs font-extrabold text-(--sobre-acento) shadow-lg">
          <Icono className="size-3.5" aria-hidden="true" /> {texto}
        </span>
        <h3 className="absolute inset-x-4 bottom-3 font-titulo text-lg leading-tight font-extrabold text-white">
          {nombre}
        </h3>
        <span className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-white text-(--acento-texto) shadow-lg transition group-hover:rotate-0 -rotate-45">
          <ArrowRight className="size-4" aria-hidden="true" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-3 text-sm text-tinta/75">{descripcion}</p>
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-center gap-3 text-xs">
            <span>
              <strong className="block font-titulo text-lg leading-none font-extrabold">
                {formatearBs(recaudado)}
              </strong>
              <span className="text-tinta/65">
                {centavosMeta ? `de ${formatearBs(meta)}` : 'recaudado'}
              </span>
            </span>
            {centavosMeta > 0 && (
              <strong className="rounded-full bg-(--acento) px-2.5 py-1 text-(--sobre-acento) tabular-nums">
                {avance.toLocaleString('es-BO', { maximumFractionDigits: 1 })}%
              </strong>
            )}
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-tinta/10">
            <span
              className="block h-full origin-left animate-avance rounded-full bg-(--acento) [animation-duration:900ms]"
              style={{ width: `${Math.max(avance, avance > 0 ? 2 : 0)}%` }}
            />
          </div>
          {rifasCount > 0 ? (
            <Link
              to={`/explorar?causa=${causaId}`}
              className="mt-4 flex h-10 items-center justify-center gap-2 rounded-full bg-(--acento) text-sm font-extrabold text-(--sobre-acento) transition hover:brightness-110 [&>svg:last-child]:transition hover:[&>svg:last-child]:translate-x-1"
            >
              <Ticket className="size-4" aria-hidden="true" />
              {rifasCount === 1 ? 'Ver su rifa' : `Ver sus ${rifasCount} rifas`}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : (
            <p className="mt-4 flex h-10 items-center justify-center rounded-full border border-dashed border-tinta/25 text-xs font-bold text-tinta/65">
              Pronto tendrá una rifa
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
