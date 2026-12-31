import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, HandCoins, HeartHandshake } from 'lucide-react';
import { tipoNovedad } from '../../datos/novedades.js';
import { formatearBs, formatearFechaCorta } from '../../utils/format.js';
import { FotoNovedad } from './FotoNovedad.jsx';

const FORMAS = {
  vertical: {
    marco: 'flex flex-col',
    foto: 'h-44',
    cuerpo: 'p-4',
    titulo: 'text-lg',
    texto: 'line-clamp-3 text-sm',
    pie: 'mt-auto',
  },
  horizontal: {
    marco: 'grid sm:grid-cols-[11rem_minmax(0,1fr)]',
    foto: 'min-h-40',
    cuerpo: 'p-4',
    titulo: 'text-base',
    texto: 'line-clamp-2 text-sm',
    pie: 'mt-auto',
  },
  destacada: {
    marco: 'grid lg:grid-cols-[1.15fr_1fr]',
    foto: 'min-h-64 lg:min-h-96',
    cuerpo: 'justify-center p-6 lg:p-9',
    titulo: 'text-2xl sm:text-3xl',
    texto: 'line-clamp-6',
    pie: '',
  },
};

/** Resumen de una novedad. Toda la tarjeta abre la publicación completa. */
export function TarjetaNovedad({ novedad, forma = 'vertical' }) {
  const { novedadId, titulo, contenido, causa, montoUsado, creadoEn } = novedad;
  const { texto, icono: Icono, acento } = tipoNovedad(novedad.tipo);
  const clases = FORMAS[forma];

  return (
    <article
      className={`group relative h-full overflow-hidden rounded-3xl border border-b-4 border-tinta/10 border-b-(--acento) bg-white text-center text-tinta shadow-lg shadow-tinta/10 transition duration-300 hover:-translate-y-1 hover:shadow-2xl ${acento} ${clases.marco}`}
    >
      <FotoNovedad novedad={novedad} className={clases.foto} />
      <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-(--acento-texto) shadow-lg">
        <Icono className="size-3.5" aria-hidden="true" /> {texto}
      </span>
      <div className={`flex min-w-0 flex-1 flex-col ${clases.cuerpo}`}>
        <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-tinta/65">
          <CalendarDays className="size-3.5" aria-hidden="true" /> {formatearFechaCorta(creadoEn)}
        </p>
        <h3 className={`mt-1.5 font-titulo leading-tight font-extrabold text-balance ${clases.titulo}`}>
          <Link
            to={`/novedades?ver=${novedadId}`}
            preventScrollReset
            className="after:absolute after:inset-0 after:rounded-3xl"
          >
            {titulo}
          </Link>
        </h3>
        <p className={`mt-2 whitespace-pre-line text-tinta/75 ${clases.texto}`}>{contenido}</p>
        <div className={`flex flex-wrap items-center justify-center gap-2 pt-3.5 text-xs font-bold ${clases.pie}`}>
          {montoUsado && (
            <span className="flex items-center gap-1.5 rounded-full bg-(--acento) px-2.5 py-1 text-(--sobre-acento) tabular-nums">
              <HandCoins className="size-3.5" aria-hidden="true" /> {formatearBs(montoUsado)}
            </span>
          )}
          {causa && (
            <span className="flex min-w-0 items-center gap-1.5 text-(--acento-texto)">
              <HeartHandshake className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{causa.nombre}</span>
            </span>
          )}
          <ArrowRight
            className="size-4 text-(--acento-texto) transition group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}
