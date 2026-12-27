import { CalendarClock, History, Tag, UserRound } from 'lucide-react';
import { formatearFecha } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { ACCIONES, legible, nombreEntidad } from './etiquetas.js';

const FECHA_ISO = /^\d{4}-\d{2}-\d{2}T/;

function Valor({ valor }) {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  if (Array.isArray(valor)) {
    if (valor.every((v) => typeof v !== 'object')) return valor.join(', ');
    return valor.map((v, i) => <Datos key={i} datos={v} />);
  }
  if (typeof valor === 'object') return <Datos datos={valor} />;
  if (FECHA_ISO.test(valor)) return formatearFecha(valor);
  return /^[A-Z]+(_[A-Z]+)*$/.test(valor) && valor.length > 3 ? legible(valor) : String(valor);
}

function Datos({ datos }) {
  return (
    <dl className="divide-y divide-tinta/10 rounded-xl border border-tinta/10 bg-white not-last:mb-2">
      {Object.entries(datos).map(([clave, valor]) => (
        <div key={clave} className="flex items-start justify-between gap-4 px-3 py-2 text-sm">
          <dt className="shrink-0 text-tinta/70">{legible(clave.replace(/Id$/, ' n.º'))}</dt>
          <dd className="min-w-0 text-right font-bold break-words">
            <Valor valor={valor} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Detalle completo de una acción registrada. */
export function EventoModal({ evento, onClose }) {
  const [accion, color] = ACCIONES[evento.accion] || [legible(evento.accion), 'slate'];
  const resumen = [
    [CalendarClock, 'Fecha', formatearFecha(evento.fecha)],
    [UserRound, 'Quién', evento.usuario ? `@${evento.usuario.alias}` : 'Sistema'],
    [Tag, 'Registro', `${nombreEntidad(evento.entidad)} n.º ${evento.entidadId}`],
  ];
  const conDatos = evento.detalle && Object.keys(evento.detalle).length > 0;

  return (
    <Modal
      open
      onClose={onClose}
      icon={History}
      badge="Auditoría"
      title={accion}
      description={`Evento n.º ${evento.auditoriaId}`}
      maxWidth="max-w-3xl"
      footer={
        <Button size="sm" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <ul className="space-y-2.5 rounded-2xl bg-nube p-4">
          {resumen.map(([Icono, titulo, valor]) => (
            <li key={titulo} className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-petroleo text-white">
                <Icono className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 text-sm">
                <span className="block text-xs text-tinta/65">{titulo}</span>
                <strong className="break-words">{valor}</strong>
              </span>
            </li>
          ))}
          <li className="pt-1">
            <Badge color={color}>{accion}</Badge>
          </li>
        </ul>
        <div>
          <h4 className="mb-2 text-sm font-extrabold">Datos guardados</h4>
          {conDatos ? (
            <Datos datos={evento.detalle} />
          ) : (
            <p className="rounded-xl bg-nube p-4 text-sm text-tinta/70">
              Esta acción no guardó datos adicionales.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
