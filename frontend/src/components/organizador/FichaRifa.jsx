import { useQuery } from '@tanstack/react-query';
import { CalendarClock, Clock, ExternalLink, Gift, Hash, HeartHandshake, Settings2, Ticket, Trophy, UserRound, Wallet } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { getDetalleRifa } from '../../features/rifas/publicApi.js';
import { formatearBs, formatearEntero, formatearFecha, multiplicarMontoBs } from '../../utils/format.js';
import { Datos } from '../panel/Datos.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Spinner } from '../ui/Feedback.jsx';
import { Modal } from '../ui/Modal.jsx';
import { AvanceVenta } from './AvanceVenta.jsx';

/** Ventana «Ver» de una rifa: su venta, sus premios y los accesos a la gestión y a la web. */
export function FichaRifa({ rifa, onClose }) {
  const { rifaId, nombre, causa, conteos, cantidadTickets, estado } = rifa;
  const cerrada = estado === 'FINALIZADA';
  const { data, isPending } = useQuery({
    queryKey: ['rifa-detalle', String(rifaId)],
    queryFn: () => getDetalleRifa(rifaId),
  });
  const premios = data?.rifa.premios ?? [];

  return (
    <Modal
      open
      onClose={onClose}
      icon={Gift}
      badge="Rifa"
      title={nombre}
      datos={[
        [HeartHandshake, 'Causa', causa?.nombre ?? 'Sin causa asignada'],
        ...(rifa.organizador ? [[UserRound, 'Organiza', rifa.organizador.nombre]] : []),
        [CalendarClock, cerrada ? 'Cerró' : 'Cierra', formatearFecha(rifa.fechaFin)],
        [Wallet, 'Recaudado', formatearBs(rifa.recaudado ?? multiplicarMontoBs(rifa.precioTicket, conteos.VENDIDO))],
      ]}
      lado={
        <span className="rounded-full bg-white">
          <Badge estado={estado} />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" to={`/rifas/${rifaId}${cerrada ? '/resultado' : ''}`}>
            {cerrada ? <Trophy /> : <ExternalLink />} {cerrada ? 'Ver el resultado' : 'Ver en la web'}
          </Button>
          <Button to={`/organizador/rifas/${rifaId}`}>
            <Settings2 /> Gestionar la rifa
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <AvanceVenta conteos={conteos} total={cantidadTickets} className="rounded-2xl bg-nube p-3.5" />
        <Datos
          datos={[
            [Ticket, 'Cada número', formatearBs(rifa.precioTicket)],
            [Hash, 'Números emitidos', formatearEntero(cantidadTickets)],
            [Clock, 'Reservados', conteos.RESERVADO ?? 0],
            [Trophy, 'Si se vende todo', formatearBs(multiplicarMontoBs(rifa.precioTicket, cantidadTickets))],
          ]}
        />
        <section>
          <h4 className="mb-2 text-sm font-extrabold">Premios</h4>
          {isPending && <Spinner className="mx-auto my-3" />}
          {!isPending && premios.length === 0 && (
            <p className="rounded-2xl bg-ambar/15 p-3 text-center text-sm">Todavía no tiene premios cargados.</p>
          )}
          <ul className="space-y-2">
            {premios.map((premio) => {
              const Dibujo = dibujoPremio(premio.nombre);
              return (
                <li key={premio.premioId} className="flex items-center gap-3 rounded-2xl border border-tinta/10 p-2.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ambar text-tinta">
                    <Dibujo className="size-5" aria-hidden="true" />
                  </span>
                  <strong className="min-w-0 flex-1 text-sm">{premio.nombre}</strong>
                  <span className="text-xs font-bold whitespace-nowrap text-tinta/70">
                    {premio.valor ? formatearBs(premio.valor) : 'Sin valor'}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </Modal>
  );
}
