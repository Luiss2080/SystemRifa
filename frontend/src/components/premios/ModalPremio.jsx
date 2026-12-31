import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarClock, HeartHandshake, Ticket, Trophy, Wallet } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { getDetalleRifa } from '../../features/rifas/publicApi.js';
import { formatearBs, formatearFecha, parteDe } from '../../utils/format.js';
import { BotonCalendario } from '../calendario/BotonCalendario.jsx';
import { Datos } from '../panel/Datos.jsx';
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
  const vendidos = rifa.cantidadTickets - rifa.ticketsDisponibles;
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
      icon={Dibujo}
      datos={[[Trophy, 'Valor del premio', formatearBs(premio.valor)]]}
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
      <div className="space-y-4">
        <div>
          <h4 className="font-titulo text-lg font-extrabold">{rifa.nombre}</h4>
          <p className="mt-1 text-sm text-tinta/75">{descripcion || rifa.descripcion}</p>
        </div>
        <Barra valor={vendidos} total={rifa.cantidadTickets} />
        <Datos datos={datos} />
      </div>
    </Modal>
  );
}

/** Avance real de la venta de la rifa. */
function Barra({ valor, total }) {
  const porcentaje = Math.round(parteDe(valor, total) * 100);
  return (
    <div className="rounded-2xl bg-nube p-3.5">
      <p className="mb-2 flex justify-between text-xs font-bold">
        <span>{valor === 1 ? '1 número tomado' : `${valor} números tomados`}</span>
        <span>{porcentaje} %</span>
      </p>
      <span className="block h-2.5 overflow-hidden rounded-full bg-tinta/10">
        <span className="block h-full rounded-full bg-verde" style={{ width: `${porcentaje}%` }} />
      </span>
    </div>
  );
}
