import {
  Bell,
  Check,
  ClipboardList,
  Clock,
  CreditCard,
  PartyPopper,
  Trash2,
  Trophy,
} from 'lucide-react';
import { montosLegibles, sinTildes } from '../../utils/format.js';
import { RowActionButton } from '../panel/AccionFila.jsx';

/** Icono y color según de qué habla el aviso. Gana la primera coincidencia. */
const TIPOS = [
  [/ganador|ganaste|felicid/, PartyPopper, 'acento-ambar'],
  [/sorteo/, Trophy, 'acento-ambar'],
  [/solicitud/, ClipboardList, 'acento-petroleo'],
  [/pago|comprobante/, CreditCard, 'acento-verde'],
  [/reserva/, Clock, 'acento-ambar'],
];
const OTRO = [null, Bell, 'acento-petroleo'];

const fmtHora = new Intl.DateTimeFormat('es-BO', {
  timeZone: 'America/La_Paz',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/** Un aviso, con sus acciones. */
export function TarjetaAviso({ aviso, onLeer, onEliminar }) {
  const { titulo, mensaje, leida, fechaCreacion } = aviso;
  const texto = sinTildes(titulo);
  const [, Icono, acento] = TIPOS.find(([patron]) => patron.test(texto)) || OTRO;
  return (
    <li
      className={`flex items-start gap-3 rounded-2xl border p-3.5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:items-center ${acento} ${leida ? 'border-tinta/10 bg-white' : 'border-(--acento)/50 bg-[color-mix(in_oklab,var(--acento)_13%,#fff)]'}`}
    >
      <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento)">
        <Icono className="size-5" aria-hidden="true" />
        {!leida && (
          <span className="absolute -top-1 -right-1 size-3 rounded-full bg-rose-600 ring-2 ring-white" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-extrabold">
          {titulo}
          {!leida && <span className="sr-only"> (sin leer)</span>}
        </h3>
        <p className="text-sm text-tinta/80">{montosLegibles(mensaje)}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 max-sm:flex-col">
        <time
          dateTime={fechaCreacion}
          className="text-xs font-semibold text-tinta/65 tabular-nums sm:mr-2"
        >
          {fmtHora.format(new Date(fechaCreacion))}
        </time>
        {!leida && (
          <RowActionButton icon={Check} title="Marcar como leído" tone="primary" onClick={onLeer} />
        )}
        <RowActionButton icon={Trash2} title="Eliminar aviso" tone="danger" onClick={onEliminar} />
      </div>
    </li>
  );
}
