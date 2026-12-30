import { useState } from 'react';
import { Ban, Ticket } from 'lucide-react';
import { anularTicketApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearFecha } from '../../utils/format.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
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
      <div className="flex items-center gap-4 rounded-2xl bg-(--acento)/10 p-3">
        <Bolillo numero={ticket.numeroTicket} color="ambar" className="size-16 text-xl" />
        <div className="space-y-1">
          <Badge estado={ticket.estado} />
          {ticket.reservadoHasta && ticket.estado === 'RESERVADO' && (
            <p className="text-xs text-tinta/70">
              Reservado hasta el {formatearFecha(ticket.reservadoHasta)}
            </p>
          )}
        </div>
      </div>
      {anulable && (
        <form id="anular-numero" onSubmit={anular} className="mt-4 space-y-2">
          <Input
            id="anular-motivo"
            label="Motivo para anularlo"
            required
            maxLength={500}
            placeholder="Ej. Lo pidió la persona que lo compró"
            helperText="La anulación no se puede deshacer."
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </form>
      )}
    </Modal>
  );
}
