import { Receipt, Ticket } from 'lucide-react';
import { metodoPago } from '../../datos/pagos.js';
import { useAjustes } from '../../hooks/useAjustes.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

const EXPLICACION = {
  PENDIENTE: 'Administración está revisando tu comprobante. Tus números siguen reservados.',
  CONFIRMADO: 'Tu pago fue verificado y tus números entran al sorteo.',
  RECHAZADO: 'El pago no pudo verificarse y los números quedaron libres. El motivo está en tus avisos.',
};

/** Detalle de un pago enviado. */
export function ModalDetallePago({ pago, onClose }) {
  const { enlaceWhatsApp } = useAjustes();
  if (!pago) return null;
  const { pagoId, rifaId, rifa, monto, metodo, referencia, estado, fecha, tickets = [] } = pago;
  const datos = [
    ['Monto', formatearBs(monto)],
    ['Método', metodoPago(metodo).nombre],
    ['Referencia', referencia || 'Sin referencia'],
    ['Enviado', formatearFecha(fecha)],
  ];
  return (
    <Modal
      open
      onClose={onClose}
      icon={Receipt}
      badge={`Pago ${pagoId}`}
      title={rifa?.nombre}
      maxWidth="max-w-xl"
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
      <p className="flex flex-wrap items-center gap-2.5 rounded-2xl bg-petroleo/10 p-3.5 text-sm">
        <Badge estado={estado} />
        <span className="min-w-52 flex-1">{EXPLICACION[estado]}</span>
      </p>
      <dl className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {datos.map(([nombre, valor]) => (
          <div key={nombre} className="rounded-2xl border border-tinta/10 p-3">
            <dt className="text-xs text-tinta/65">{nombre}</dt>
            <dd className="font-extrabold break-words">{valor}</dd>
          </div>
        ))}
      </dl>
      {tickets.length > 0 && (
        <>
          <p className="mt-4 text-xs font-bold text-tinta/70">Números de este pago</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {tickets.map(({ ticketId, numeroTicket }) => (
              <li
                key={ticketId}
                className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-ambar px-2 font-titulo font-extrabold tabular-nums"
              >
                {numeroTicket}
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}
