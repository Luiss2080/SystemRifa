import { CalendarDays, CreditCard, Hash, Receipt, Ticket, Wallet } from 'lucide-react';
import { metodoPago } from '../../datos/pagos.js';
import { useAjustes } from '../../hooks/useAjustes.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { StepIndicator } from '../ui/Stepper.jsx';

const EXPLICACION = {
  PENDIENTE: 'Administración está revisando tu comprobante. Tus números siguen reservados.',
  CONFIRMADO: 'Tu pago fue verificado y tus números entran al sorteo.',
  RECHAZADO: 'El pago no pudo verificarse y los números quedaron libres. El motivo está en tus avisos.',
};

const pasosDe = (estado) => [
  { label: 'Enviado' },
  { label: 'En revisión' },
  { label: estado === 'RECHAZADO' ? 'Rechazado' : 'Confirmado' },
];

/** Detalle de un pago enviado. */
export function ModalDetallePago({ pago, onClose }) {
  const { enlaceWhatsApp } = useAjustes();
  if (!pago) return null;
  const { pagoId, rifaId, rifa, monto, metodo, referencia, estado, fecha, tickets = [] } = pago;
  const datos = [
    [Wallet, 'Monto', formatearBs(monto)],
    [CreditCard, 'Método', metodoPago(metodo).nombre],
    [Hash, 'Referencia', referencia || 'Sin referencia'],
    [CalendarDays, 'Enviado', formatearFecha(fecha)],
  ];
  return (
    <Modal
      open
      onClose={onClose}
      icon={Receipt}
      badge={`Pago ${pagoId}`}
      title={rifa?.nombre}
      datos={datos}
      lado={
        <span className="rounded-full bg-white">
          <Badge estado={estado} />
        </span>
      }
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            target="_blank"
            rel="noreferrer"
            href={enlaceWhatsApp(`Hola, tengo una consulta sobre mi pago ${pagoId}.`)}
          >
            <LogoWhatsApp /> Consultar
          </Button>
          <Button size="sm" to={`/rifas/${rifaId}`}>
            <Ticket /> Ver la rifa
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-center">
        <div className="text-left">
          <StepIndicator steps={pasosDe(estado)} currentStep={estado === 'PENDIENTE' ? 1 : 3} />
        </div>
        <p className="rounded-2xl bg-petroleo/10 p-4 text-sm text-balance">{EXPLICACION[estado]}</p>
        {tickets.length > 0 && (
          <div>
            <p className="text-sm font-extrabold">
              {tickets.length === 1 ? 'Número de este pago' : 'Números de este pago'}
            </p>
            <ul className="mt-2.5 flex flex-wrap justify-center gap-2">
              {tickets.map(({ ticketId, numeroTicket }) => (
                <li
                  key={ticketId}
                  className="flex h-11 min-w-11 items-center justify-center rounded-xl bg-ambar px-2.5 font-titulo font-extrabold tabular-nums"
                >
                  {numeroTicket}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Modal>
  );
}
