import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarClock, HeartHandshake, Ticket, Trophy, Wallet } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { getDetalleRifa } from '../../features/rifas/publicApi.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';
import { BotonCalendario } from '../calendario/BotonCalendario.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

/** Ficha del premio con la rifa que lo entrega. */
export function ModalPremio({ premio, onClose }) {
  const { rifa } = premio;
  const Dibujo = dibujoPremio(premio.nombre);
  const { data } = useQuery({
    queryKey: ['rifa-detalle', String(rifa.rifaId)],
    queryFn: () => getDetalleRifa(rifa.rifaId),
  });
  const descripcion = data?.rifa.premios?.find((p) => p.premioId === premio.premioId)?.descripcion;
  const datos = [
    [Wallet, 'Cada número', formatearBs(rifa.precioTicket)],
    [Ticket, 'Números libres', `${rifa.ticketsDisponibles} de ${rifa.cantidadTickets}`],
    [CalendarClock, 'Cierra', formatearFecha(rifa.fechaFin)],
    [HeartHandshake, 'Apoya a', rifa.causa?.nombre],
  ];

  return (
    <Modal
      open
      onClose={onClose}
      title={premio.nombre}
      badge="Premio"
      icon={Trophy}
      tone="amber"
      maxWidth="max-w-2xl"
      footer={
        <>
          <BotonCalendario rifas={[rifa]} variant="secondary">
            Agendar el cierre
          </BotonCalendario>
          <Button to={`/rifas/${rifa.rifaId}`}>
            Elegir mis números <ArrowRight />
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
        <div className="noche relative isolate flex min-h-48 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl p-4">
          <Dibujo className="size-28 animate-flotar text-ambar" strokeWidth={1.2} aria-hidden="true" />
          <strong className="font-titulo text-xl font-extrabold">{formatearBs(premio.valor)}</strong>
        </div>
        <div>
          <p className="font-extrabold">{rifa.nombre}</p>
          <p className="mt-1 text-sm text-tinta/75">{descripcion || rifa.descripcion}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            {datos.map(([Icono, nombre, valor]) => (
              <div key={nombre} className="rounded-xl bg-nube p-2.5">
                <dt className="flex items-center gap-1.5 text-xs text-tinta/70">
                  <Icono className="size-3.5 text-petroleo" aria-hidden="true" /> {nombre}
                </dt>
                <dd className="mt-0.5 text-sm font-extrabold">{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Modal>
  );
}
