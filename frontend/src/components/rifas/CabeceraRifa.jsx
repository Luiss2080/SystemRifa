import { Link } from 'react-router-dom';
import { CalendarClock, ChevronRight, HeartHandshake, Ticket, Trophy } from 'lucide-react';
import { temaCausa } from '../../datos/causas.js';
import { fotoCausa } from '../../datos/fotos.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';
import { BotonFavorita } from '../comunidad/BotonFavorita.jsx';
import { Chispas, Franja } from '../ui/Adornos.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Compartir } from './Compartir.jsx';
import { CuentaRegresiva } from './CuentaRegresiva.jsx';

/** Portada de una rifa: causa, precio, tiempo que queda y avance de venta. */
export function CabeceraRifa({ rifa, abierta }) {
  const { rifaId, nombre, descripcion, causa, precioTicket, cantidadTickets, fechaFin, conteos } = rifa;
  const tema = temaCausa(causa ?? {});
  const vendidos = conteos?.VENDIDO ?? 0;
  const reservados = conteos?.RESERVADO ?? 0;
  const parte = (n) => `${(n / Math.max(1, cantidadTickets)) * 100}%`;

  return (
    <section className="noche seccion relative isolate overflow-hidden">
      <img
        src={fotoCausa(tema.id)}
        alt=""
        className="absolute inset-0 -z-20 size-full animate-acercar object-cover"
      />
      <span
        className="absolute inset-0 -z-10 bg-linear-to-r from-tinta via-tinta/85 to-tinta/40 max-lg:bg-tinta/80"
        aria-hidden="true"
      />
      <Chispas />
      <Franja className="absolute inset-x-0 bottom-0" />
      <div className="grid items-center gap-7 lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0">
          <nav aria-label="Ruta" className="flex items-center gap-1 text-sm text-white/75">
            <Link to="/explorar" className="hover:text-ambar">
              Rifas
            </Link>
            <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate font-semibold text-white">{nombre}</span>
          </nav>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-ambar px-3.5 py-1 text-xs font-extrabold text-tinta">
            <HeartHandshake className="size-4" aria-hidden="true" /> {causa?.nombre}
          </p>
          <h1 className="mt-3 animate-linea font-titulo text-3xl leading-[1.08] font-extrabold tracking-tight text-balance uppercase sm:text-4xl xl:text-5xl">
            {nombre}
          </h1>
          {descripcion && (
            <p className="mt-3 max-w-xl animate-aparecer text-pretty text-white/85 sm:text-lg">
              {descripcion}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <BotonFavorita rifa={rifa} forma="vidrio" />
            <Compartir titulo={nombre} texto={`Mira esta rifa solidaria: ${nombre}.`} />
          </div>
        </div>

        <div className="animate-brotar rounded-3xl border border-white/20 bg-tinta/60 p-4 shadow-2xl backdrop-blur-md sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-bold">
              <CalendarClock className="size-4 text-ambar" aria-hidden="true" />
              {abierta ? 'Cierra en' : 'Cerró'}
            </p>
            <span className="flex rounded-full bg-white">
              <Badge estado={rifa.estado} />
            </span>
          </div>
          {abierta ? (
            <CuentaRegresiva hasta={fechaFin} />
          ) : (
            <div className="rounded-2xl bg-white p-4 text-center text-tinta">
              <p className="font-titulo text-xl font-extrabold">{formatearFecha(fechaFin)}</p>
              {rifa.estado === 'FINALIZADA' ? (
                <Button to={`/rifas/${rifaId}/resultado`} className="mt-3">
                  <Trophy /> Ver el resultado
                </Button>
              ) : (
                <p className="text-sm text-tinta/70">Pronto se realizará el sorteo.</p>
              )}
            </div>
          )}
          <div className="mt-4 flex items-end justify-between">
            <p>
              <span className="block text-xs text-white/75">Cada número</span>
              <strong className="font-titulo text-3xl leading-none font-extrabold text-ambar">
                {formatearBs(precioTicket)}
              </strong>
            </p>
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <Ticket className="size-4 text-ambar" aria-hidden="true" />
              {conteos?.DISPONIBLE ?? 0} de {cantidadTickets} libres
            </p>
          </div>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-white/20">
            <span className="origin-left animate-avance bg-verde" style={{ width: parte(vendidos) }} />
            <span className="bg-ambar" style={{ width: parte(reservados) }} />
          </div>
          <p className="mt-2 flex flex-wrap gap-x-4 text-xs text-white/85">
            <span>
              <i className="mr-1.5 inline-block size-2.5 rounded-full bg-verde" />
              {vendidos} vendidos
            </span>
            <span>
              <i className="mr-1.5 inline-block size-2.5 rounded-full bg-ambar" />
              {reservados} reservados
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
