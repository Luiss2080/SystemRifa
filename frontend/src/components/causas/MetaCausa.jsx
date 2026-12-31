import { Goal, HeartHandshake, Newspaper, Ticket } from 'lucide-react';
import { aCentavos, deCentavos, formatearBs } from '../../utils/format.js';
import { Contador } from '../ui/Contador.jsx';

/** Anillo con el avance hacia la meta, la historia de la causa y sus cifras. */
export function MetaCausa({ causa, totalNovedades }) {
  const { descripcion, meta, recaudado, rifasCount = 0 } = causa;
  const falta = Math.max(0, aCentavos(meta) - aCentavos(recaudado));
  const parte = aCentavos(meta) ? aCentavos(recaudado) / aCentavos(meta) : null;
  const cifras = [
    { icono: Ticket, valor: rifasCount, texto: rifasCount === 1 ? 'rifa' : 'rifas' },
    { icono: Newspaper, valor: totalNovedades, texto: totalNovedades === 1 ? 'novedad' : 'novedades' },
    ...(parte === null ? [] : [{ icono: Goal, valor: formatearBs(deCentavos(falta)), texto: 'faltan para la meta' }]),
  ];

  return (
    <div className="revelar grid items-center gap-6 overflow-hidden rounded-3xl border border-b-4 border-tinta/10 border-b-(--acento) bg-white p-5 shadow-xl shadow-tinta/10 sm:p-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-10">
      <div className="relative mx-auto flex size-56 items-center justify-center text-center">
        <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90 fill-none" aria-hidden="true">
          <circle cx="22" cy="22" r="19.5" strokeWidth="3.5" className="stroke-tinta/10" />
          <circle
            cx="22"
            cy="22"
            r="19.5"
            strokeWidth="3.5"
            pathLength="100"
            strokeDasharray={`${parte === null ? 100 : Math.max(1, Math.min(100, parte * 100))} 100`}
            strokeLinecap="round"
            className="animate-dibujar stroke-(--acento)"
          />
        </svg>
        <p>
          <Contador valor={formatearBs(recaudado)} className="block font-titulo text-2xl font-extrabold" />
          <span className="block text-xs text-tinta/65">
            {parte === null ? 'recaudado' : `de ${formatearBs(meta)}`}
          </span>
          {parte !== null && (
            <span className="mt-2 inline-block rounded-full bg-(--acento) px-3 py-1 text-sm font-extrabold text-(--sobre-acento) tabular-nums">
              {parte.toLocaleString('es-BO', { style: 'percent', maximumFractionDigits: 1 })}
            </span>
          )}
        </p>
      </div>
      <div className="min-w-0">
        <h2 className="flex items-center justify-center gap-2 font-titulo text-xl font-extrabold">
          <HeartHandshake className="size-6 text-(--acento-texto)" aria-hidden="true" /> A quién ayudas
        </h2>
        <p className="mt-2 leading-relaxed whitespace-pre-line text-tinta/80">
          {descripcion || 'Quien organiza todavía no ha escrito la descripción de esta causa.'}
        </p>
        <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
          {cifras.map(({ icono: Icono, valor, texto }) => (
            <li
              key={texto}
              className="flex flex-1 items-center justify-center gap-2.5 rounded-2xl bg-(--acento)/15 px-3.5 py-2.5 whitespace-nowrap"
            >
              <Icono className="size-5 text-(--acento-texto)" aria-hidden="true" />
              <span className="text-xs text-tinta/75">
                <strong className="block text-base leading-tight text-tinta tabular-nums">{valor}</strong>
                {texto}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
