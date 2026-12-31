import { useState } from 'react';
import { ListChecks, Ticket, UserRound } from 'lucide-react';
import { cambiarEstadoSolicitudApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearBs, nombrePersona } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';

const RECHAZAR = {
  estado: 'RECHAZADA',
  titulo: 'Rechazar',
  detalle: 'Cierra la solicitud. Hay que explicar el motivo.',
};

/** Cambios que admite la API desde cada estado. */
const SIGUIENTES = {
  REVISION: [
    { estado: 'ESPERANDO_PAGO', titulo: 'Pedir el pago', detalle: 'Si hay tarifa de publicación.' },
    {
      estado: 'PAGO_CONFIRMADO',
      titulo: 'Seguir sin cobro',
      detalle: 'Solo si la publicación es gratuita.',
    },
    RECHAZAR,
  ],
  ESPERANDO_PAGO: [
    {
      estado: 'PAGO_CONFIRMADO',
      titulo: 'Confirmar el pago',
      detalle: 'Con la referencia del comprobante.',
    },
    RECHAZAR,
  ],
  PAGO_CONFIRMADO: [RECHAZAR],
};

export function CambiarEstado({ solicitud, onClose }) {
  const opciones = SIGUIENTES[solicitud.estado] ?? [];
  const [estado, setEstado] = useState(opciones[0]?.estado);
  const [referencia, setReferencia] = useState(solicitud.referenciaPago || '');
  const [observacion, setObservacion] = useState(solicitud.observacion || '');
  const [ocupado, ejecutar] = useAccion([['admin-solicitudes'], ['contador', 'solicitudes']]);

  const rechaza = estado === 'RECHAZADA';
  const pideReferencia = solicitud.estado === 'ESPERANDO_PAGO' && !rechaza;
  const incompleto = (rechaza && !observacion.trim()) || (pideReferencia && !referencia.trim());

  async function guardar(e) {
    e.preventDefault();
    const listo = await ejecutar(
      () =>
        cambiarEstadoSolicitudApi(solicitud.rifaSolicitadaId, {
          estado,
          referenciaPago: referencia.trim() || null,
          observacion: observacion.trim() || null,
        }),
      {
        exito: [
          rechaza ? 'Solicitud rechazada' : 'Solicitud actualizada',
          'La persona recibió un aviso.',
        ],
        error: 'No se pudo cambiar el estado',
      }
    );
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Avanzar la solicitud"
      description={solicitud.nombre}
      badge={`Solicitud n.º ${solicitud.rifaSolicitadaId}`}
      icon={ListChecks}
      datos={[
        [UserRound, 'Solicita', nombrePersona(solicitud.usuario)],
        [Ticket, 'Números', `${solicitud.cantidadTickets} a ${formatearBs(solicitud.precioTicket)}`],
      ]}
      lado={
        <span className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">
          Ahora está
          <span className="rounded-full bg-white">
            <Badge estado={solicitud.estado} />
          </span>
        </span>
      }
      tone={rechaza ? 'danger' : 'amber'}
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="cambiar-estado"
            size="sm"
            variant={rechaza ? 'danger' : 'primary'}
            loading={ocupado}
            disabled={incompleto}
          >
            {rechaza ? 'Rechazar solicitud' : 'Guardar cambio'}
          </Button>
        </>
      }
    >
      <form id="cambiar-estado" onSubmit={guardar} className="space-y-4">
        <fieldset className="grid gap-2 sm:auto-cols-fr sm:grid-flow-col">
          <legend className="sr-only">Nuevo estado</legend>
          {opciones.map((opcion) => (
            <label
              key={opcion.estado}
              className="relative cursor-pointer rounded-2xl border border-tinta/15 p-3 transition hover:-translate-y-0.5 hover:border-(--acento) has-checked:border-(--acento) has-checked:bg-(--acento)/15 has-focus-visible:ring-4 has-focus-visible:ring-(--acento)/25"
            >
              <input
                type="radio"
                name="estado"
                className="sr-only"
                checked={estado === opcion.estado}
                onChange={() => setEstado(opcion.estado)}
              />
              <span className="block text-sm font-extrabold">{opcion.titulo}</span>
              <span className="block text-xs text-tinta/75">{opcion.detalle}</span>
            </label>
          ))}
        </fieldset>
        {pideReferencia && (
          <Input
            id="solicitud-referencia"
            label="Referencia del pago"
            required
            maxLength={80}
            placeholder="Número del comprobante"
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
          />
        )}
        <Textarea
          id="solicitud-observacion"
          label={rechaza ? 'Motivo del rechazo' : 'Nota para la persona (opcional)'}
          required={rechaza}
          maxLength={2000}
          value={observacion}
          onChange={(e) => setObservacion(e.target.value)}
        />
      </form>
    </Modal>
  );
}
