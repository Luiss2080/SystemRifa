import { Clock, Gift, HeartHandshake } from 'lucide-react';
import { temaCausa } from '../../datos/causas.js';
import { fotoCausa } from '../../datos/fotos.js';
import { formatearBs, formatearEntero } from '../../utils/format.js';
import { duracion, recaudacionMaxima } from './formulario.js';

const MUESTRA = 24;

/** Así se verá la rifa publicada; cambia mientras se llena el formulario. */
export function VistaPrevia({ form, causa }) {
  const tema = causa && temaCausa(causa);
  const cantidad = Math.max(0, Math.trunc(Number(form.cantidadTickets) || 0));
  const muestra = Math.min(cantidad, MUESTRA);

  return (
    <article
      aria-label="Vista previa"
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-b-[3px] border-tinta/10 border-b-(--acento) bg-white shadow-sm ${tema?.acento ?? 'acento-verde'}`}
    >
      <div className="relative isolate flex min-h-40 flex-1 flex-col justify-end overflow-hidden p-4 text-white">
        <img
          key={tema?.id}
          src={fotoCausa(tema?.id)}
          alt=""
          className="absolute inset-0 -z-20 size-full animate-aparecer object-cover"
        />
        <span className="absolute inset-0 -z-10 bg-linear-to-t from-tinta via-tinta/60 to-transparent" />
        <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-tinta">
          <Clock className="size-3.5" aria-hidden="true" /> {duracion(form) ?? 'Revisa las fechas'}
        </span>
        <h2 className="line-clamp-2 font-titulo text-xl leading-tight font-extrabold">
          {form.nombre.trim() || 'El nombre de tu rifa'}
        </h2>
        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
          <HeartHandshake className="size-3.5 shrink-0" aria-hidden="true" />
          {causa?.nombre ?? 'Sin causa asignada'}
        </p>
      </div>
      <div className="flex flex-col gap-3 p-4">
        <p className="line-clamp-3 text-sm text-tinta/75">
          {form.descripcion.trim() || 'Aquí se leerá la descripción de tu rifa.'}
        </p>
        <div className="grid grid-cols-8 gap-1.5" aria-hidden="true">
          {Array.from({ length: muestra }, (_, i) => (
            <span
              key={i}
              className="flex h-7 animate-brotar items-center justify-center rounded-md bg-(--acento)/20 text-[11px] font-extrabold tabular-nums"
              style={{ animationDelay: `${i * 15}ms` }}
            >
              {i + 1}
            </span>
          ))}
        </div>
        {cantidad > muestra && (
          <p className="text-center text-xs font-semibold text-tinta/65">
            y {formatearEntero(cantidad - muestra)} números más
          </p>
        )}
        <dl className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-xl bg-(--acento)/15 p-2.5">
            <dt className="text-xs text-tinta/70">Cada número</dt>
            <dd className="font-titulo text-lg font-extrabold">{formatearBs(form.precioTicket)}</dd>
          </div>
          <div className="rounded-xl bg-(--acento) p-2.5 text-(--sobre-acento)">
            <dt className="text-xs">Si vendes todo</dt>
            <dd className="font-titulo text-lg font-extrabold">
              {formatearBs(recaudacionMaxima(form))}
            </dd>
          </div>
        </dl>
        <p className="flex items-center justify-center gap-1.5 text-xs text-tinta/70">
          <Gift className="size-3.5" aria-hidden="true" /> Los premios se cargan cuando se aprueba.
        </p>
      </div>
    </article>
  );
}
