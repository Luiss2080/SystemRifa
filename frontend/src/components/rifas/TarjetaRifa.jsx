import { Link } from 'react-router-dom';
import { ArrowRight, Clock, HeartHandshake } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs, tiempoRestante } from '../../utils/format.js';

const ACENTOS = ['acento-verde', 'acento-ambar', 'acento-petroleo'];
const HORAS_URGENTE = 48;

/** Rifa abierta en forma de boleto: premio, precio, avance de venta y cierre. */
export function TarjetaRifa({ rifa, turno = 0 }) {
  const { rifaId, nombre, causa, premios = [], precioTicket, cantidadTickets, fechaFin } = rifa;
  const libres = rifa.ticketsDisponibles ?? 0;
  const tomados = cantidadTickets - libres;
  const avance = Math.round((tomados / Math.max(1, cantidadTickets)) * 100);
  const premio = premios[0];
  const Dibujo = dibujoPremio(premio?.nombre);
  const urgente = new Date(fechaFin) - Date.now() < HORAS_URGENTE * 3_600_000;

  return (
    <article
      className={`inclina foco brillo group flex flex-col overflow-hidden rounded-3xl border border-tinta/10 bg-white shadow-lg shadow-tinta/10 hover:-translate-y-1.5 hover:shadow-2xl ${ACENTOS[turno % 3]}`}
    >
      <div className="relative isolate overflow-hidden bg-(--acento) p-4 text-(--sobre-acento)">
        <Dibujo
          className="absolute -right-4 -bottom-6 -z-10 size-40 -rotate-12 opacity-20 transition duration-500 group-hover:scale-110 group-hover:rotate-0"
          strokeWidth={1.2}
          aria-hidden="true"
        />
        <div className="flex items-start justify-between gap-2">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-(--acento-texto) shadow-lg shadow-tinta/15 transition duration-500 group-hover:-rotate-6">
            <Dibujo className="size-8" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <span
            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${urgente ? 'animate-latido bg-rose-600 text-white [--latido:var(--color-rose-500)]' : 'bg-white text-tinta'}`}
          >
            <Clock className="size-3.5" aria-hidden="true" />
            {tiempoRestante(fechaFin)}
          </span>
        </div>
        <p className="mt-3 line-clamp-1 font-titulo text-lg leading-tight font-extrabold">
          {premio?.nombre || 'Premio por confirmar'}
        </p>
        <p className="text-xs font-semibold opacity-90">
          {premio && `Valor ${formatearBs(premio.valor)}`}
          {premios.length > 1 && ` y ${premios.length - 1} premio${premios.length > 2 ? 's' : ''} más`}
        </p>
      </div>

      {/* Corte del boleto */}
      <div className="relative h-0 border-t-2 border-dashed border-tinta/20">
        <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-nube shadow-inner" />
        <span className="absolute -top-2.5 -right-2.5 size-5 rounded-full bg-nube shadow-inner" />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 font-extrabold">{nombre}</h3>
        {causa && (
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-(--acento-texto)">
            <HeartHandshake className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="line-clamp-1">{causa.nombre}</span>
          </p>
        )}
        <div className="mt-3">
          <div className="flex justify-between text-xs">
            <span className="text-tinta/70">
              <strong className="text-tinta tabular-nums">{libres}</strong> de {cantidadTickets} libres
            </span>
            <strong className="tabular-nums">{avance}%</strong>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-tinta/10">
            <span
              className="block h-full origin-left animate-avance rounded-full bg-(--acento) [animation-duration:900ms]"
              style={{ width: `${avance}%` }}
            />
          </div>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p>
            <span className="block text-[11px] text-tinta/65">Cada número</span>
            <strong className="font-titulo text-xl font-extrabold">{formatearBs(precioTicket)}</strong>
          </p>
          <Link
            to={`/rifas/${rifaId}`}
            aria-label={`Elegir números de ${nombre}`}
            className="flex h-10 items-center gap-1.5 rounded-full bg-(--acento) px-4 text-sm font-extrabold text-(--sobre-acento) shadow-md transition hover:brightness-110 [&>svg]:transition hover:[&>svg]:translate-x-1"
          >
            Elegir números <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
