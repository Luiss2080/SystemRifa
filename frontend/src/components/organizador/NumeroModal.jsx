import { useState } from 'react';
import { Ban, Ticket, TriangleAlert } from 'lucide-react';
import { anularTicketApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearFecha } from '../../utils/format.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { clavesRifa } from './claves.js';

const EXPLICACION = {
  DISPONIBLE: 'Cualquier persona puede elegirlo.',
  RESERVADO: 'Alguien lo reservó y falta confirmar su pago.',
  VENDIDO: 'Está pagado y participa en el sorteo.',
  ANULADO: 'No se vende ni participa en el sorteo.',
};

/** Estado de un número y su anulación. */
export function NumeroModal({ rifaId, ticket, puedeAnular, onClose }) {
  const [motivo, setMotivo] = useState('');
  const [ocupado, ejecutar] = useAccion(clavesRifa(rifaId));
  const anulable = puedeAnular && ticket.estado !== 'ANULADO';

  async function anular(e) {
    e.preventDefault();
    const listo = await ejecutar(() => anularTicketApi(ticket.ticketId, motivo.trim()), {
      exito: ['Número anulado', `El ${ticket.numeroTicket} ya no participa.`],
      error: 'No se pudo anular el número',
    });
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Número ${ticket.numeroTicket}`}
      description={EXPLICACION[ticket.estado]}
      badge="Tablero"
      icon={Ticket}
      lado={
        <>
          <Bolillo numero={ticket.numeroTicket} color="ambar" className="size-24 animate-flotar text-3xl max-md:hidden" />
          <span className="rounded-full bg-white">
            <Badge estado={ticket.estado} />
          </span>
          {ticket.reservadoHasta && ticket.estado === 'RESERVADO' && (
            <p className="text-xs font-semibold">Hasta el {formatearFecha(ticket.reservadoHasta)}</p>
          )}
        </>
      }
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
          {anulable && (
            <Button
              type="submit"
              form="anular-numero"
              variant="danger"
              size="sm"
              loading={ocupado}
              disabled={motivo.trim().length < 3}
            >
              <Ban /> Anular número
            </Button>
          )}
        </>
      }
    >
      {anulable ? (
        <form id="anular-numero" onSubmit={anular} className="space-y-3">
          <p className="flex items-center gap-3 rounded-2xl bg-rose-50 p-4 text-sm">
            <TriangleAlert className="size-5 shrink-0 text-rose-700" aria-hidden="true" />
            Al anularlo sale de la venta y del sorteo. No se puede deshacer.
          </p>
          <Textarea
            id="anular-motivo"
            label="Motivo para anularlo"
            required
            rows={4}
            maxLength={500}
            placeholder="Ej. Lo pidió la persona que lo compró"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </form>
      ) : (
        <p className="rounded-2xl bg-(--acento)/10 p-5 text-center text-sm">
          {ticket.estado === 'ANULADO'
            ? 'Este número ya está anulado y no admite más cambios.'
            : 'Solo administración puede anular este número.'}
        </p>
      )}
    </Modal>
  );
}
