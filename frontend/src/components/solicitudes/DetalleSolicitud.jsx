import {
  Banknote,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Hash,
  HeartHandshake,
  MessageSquareText,
  Receipt,
  User,
} from 'lucide-react';
import { formatearBs, formatearFecha } from '../../utils/format.js';
import { nombrePersona } from '../pagos/pagos.js';
import { Datos } from '../panel/Datos.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Modal } from '../ui/Modal.jsx';
import { StepIndicator } from '../ui/Stepper.jsx';
import { recaudacionMaxima } from './formulario.js';

const ETAPAS = [
  { label: 'En revisión', estado: 'REVISION' },
  { label: 'Esperando pago', estado: 'ESPERANDO_PAGO' },
  { label: 'Pago confirmado', estado: 'PAGO_CONFIRMADO' },
  { label: 'Aprobada', estado: 'APROBADA' },
];

/** Propuesta completa con la etapa en la que está. `footer` lleva las acciones de cada módulo. */
export function DetalleSolicitud({ solicitud: s, onClose, footer }) {
  const etapa = ETAPAS.findIndex(({ estado }) => estado === s.estado);
  return (
    <Modal
      open
      onClose={onClose}
      title={s.nombre}
      description={`Solicitud n.º ${s.rifaSolicitadaId}, enviada el ${formatearFecha(s.fechaSolicitud)}`}
      badge="Solicitud de rifa"
      icon={ClipboardList}
      maxWidth="max-w-4xl"
      footer={footer}
    >
      <div className="space-y-3">
        {etapa >= 0 ? (
          <StepIndicator
            steps={ETAPAS}
            currentStep={s.estado === 'APROBADA' ? ETAPAS.length : etapa}
          />
        ) : (
          <Badge estado={s.estado} />
        )}
        {s.observacion && (
          <p className="flex gap-2.5 rounded-2xl bg-ambar/20 p-3 text-sm">
            <MessageSquareText className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              <strong>Nota de administración:</strong> {s.observacion}
            </span>
          </p>
        )}
        <Datos
          className="sm:grid-cols-2"
          datos={[
            [User, 'Solicitante', nombrePersona(s.usuario)],
            [HeartHandshake, 'Causa', s.causa?.nombre ?? 'Sin causa asignada'],
            [Hash, 'Números', `${s.cantidadTickets} a ${formatearBs(s.precioTicket)}`],
            [Banknote, 'Si se vende todo', formatearBs(recaudacionMaxima(s))],
            [CalendarDays, 'Inicio', formatearFecha(s.fechaInicio)],
            [CalendarClock, 'Cierre', formatearFecha(s.fechaFin)],
            ...(s.referenciaPago ? [[Receipt, 'Pago de publicación', s.referenciaPago]] : []),
          ]}
        />
        {s.descripcion && (
          <div className="rounded-2xl border border-tinta/10 p-3">
            <h4 className="text-xs font-bold text-tinta/70">Descripción</h4>
            <p className="mt-1 text-sm whitespace-pre-line">{s.descripcion}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
