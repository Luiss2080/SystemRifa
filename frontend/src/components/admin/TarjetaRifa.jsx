import { CalendarClock, ExternalLink, Settings2, UserRound, Wallet } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs, formatearFechaCorta, tiempoRestante } from '../../utils/format.js';
import { AvanceVenta } from '../organizador/AvanceVenta.jsx';
import { colorPanel } from '../panel/colores.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';

/** Rifa de cualquier organizador, con su venta y el acceso a gestionarla. */
export function TarjetaRifa({ rifa, color }) {
  const tono = colorPanel(color);
  const Dibujo = dibujoPremio(rifa.premios[0]?.nombre ?? rifa.nombre);
  const abierta = rifa.estado !== 'FINALIZADA';
  const datos = [
    [UserRound, `@${rifa.organizador.alias}`],
    [Wallet, formatearBs(rifa.recaudado)],
    [CalendarClock, abierta ? tiempoRestante(rifa.fechaFin) : formatearFechaCorta(rifa.fechaFin)],
  ];
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-b-[3px] border-tinta/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${tono.acento} ${tono.borde}`}
    >
      <header className="relative flex items-center gap-3 overflow-hidden bg-(--acento) p-4 text-(--sobre-acento)">
        <Dibujo
          className="pointer-events-none absolute -right-3 -bottom-5 size-24 opacity-20 transition duration-500 group-hover:scale-110 group-hover:-rotate-6"
          strokeWidth={1.4}
          aria-hidden="true"
        />
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-(--acento-texto) shadow-lg shadow-tinta/15">
          <Dibujo className="size-6" aria-hidden="true" />
        </span>
        <div className="relative min-w-0">
          <h3 className="line-clamp-2 leading-tight font-extrabold">{rifa.nombre}</h3>
          <p className="line-clamp-2 text-xs font-semibold opacity-90">
            {rifa.causa?.nombre ?? 'Sin causa asignada'}
          </p>
        </div>
      </header>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <Badge estado={rifa.estado} />
          <strong className="text-sm tabular-nums">{formatearBs(rifa.precioTicket)}</strong>
        </div>
        <AvanceVenta conteos={rifa.conteos} total={rifa.cantidadTickets} />
        <ul className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-bold">
          {datos.map(([Icono, texto]) => (
            <li key={texto} className="min-w-0 rounded-xl bg-(--acento)/12 px-1.5 py-2">
              <Icono className="mx-auto mb-1 size-4 text-(--acento-texto)" aria-hidden="true" />
              <span className="block leading-tight wrap-anywhere" title={texto}>
                {texto}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex gap-2">
          <Button to={`/organizador/rifas/${rifa.rifaId}`} size="sm" className="grow">
            <Settings2 /> Gestionar
          </Button>
          <Button
            to={`/rifas/${rifa.rifaId}${abierta ? '' : '/resultado'}`}
            variant="secondary"
            size="sm"
            aria-label={`Ver ${rifa.nombre} en la web`}
          >
            <ExternalLink />
          </Button>
        </div>
      </div>
    </article>
  );
}
