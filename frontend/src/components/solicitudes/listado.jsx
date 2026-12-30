/* eslint-disable react-refresh/only-export-components -- son columnas y filtros, no componentes */
import {
  Banknote,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  ListChecks,
  XCircle,
} from 'lucide-react';
import { formatearBs, formatearFechaCorta } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';

/** Filtros, columnas y cifras que comparten «Solicitudes» y «Mis solicitudes». */
export const ESTADOS_SOLICITUD = [
  { value: '', label: 'Todos los estados' },
  { value: 'REVISION', label: 'En revisión' },
  { value: 'ESPERANDO_PAGO', label: 'Esperando pago' },
  { value: 'PAGO_CONFIRMADO', label: 'Pago confirmado' },
  { value: 'APROBADA', label: 'Aprobadas' },
  { value: 'RECHAZADA', label: 'Rechazadas' },
];

export const CODIGOS_SOLICITUD = ESTADOS_SOLICITUD.slice(1).map(({ value }) => value);

export const ORDENES_SOLICITUD = [
  { value: 'recientes', label: 'Más recientes' },
  {
    value: 'numeros',
    label: 'Más números',
    comparar: (a, b) => b.cantidadTickets - a.cantidadTickets,
  },
  { value: 'precio', label: 'Mayor precio', comparar: (a, b) => b.precioTicket - a.precioTicket },
];

export const esAbierta = ({ estado }) => estado !== 'APROBADA' && estado !== 'RECHAZADA';

export const camposSolicitud = (s) => [
  s.rifaSolicitadaId,
  s.nombre,
  s.causa?.nombre,
  s.referenciaPago,
  s.usuario?.alias,
  s.usuario?.nombres,
  s.usuario?.apellidos,
];

export const columnaRifa = {
  key: 'nombre',
  label: 'Rifa propuesta',
  icon: ClipboardList,
  render: (s) => (
    <>
      <p className="font-extrabold">{s.nombre}</p>
      <p className="text-xs text-tinta/65">{s.causa?.nombre ?? 'Sin causa asignada'}</p>
    </>
  ),
};

export const columnasSolicitud = [
  {
    key: 'numeros',
    label: 'Números',
    icon: Banknote,
    render: (s) => (
      <>
        <p className="font-bold whitespace-nowrap">{formatearBs(s.precioTicket)}</p>
        <p className="text-xs whitespace-nowrap text-tinta/65">{s.cantidadTickets} números</p>
      </>
    ),
  },
  {
    key: 'fechas',
    label: 'Venta',
    icon: CalendarDays,
    render: (s) => (
      <p className="text-xs whitespace-nowrap">
        {formatearFechaCorta(s.fechaInicio)}
        <span className="block text-tinta/65">al {formatearFechaCorta(s.fechaFin)}</span>
      </p>
    ),
  },
  {
    key: 'estado',
    label: 'Estado',
    icon: CheckCircle2,
    render: (s) => <Badge estado={s.estado} />,
  },
];

/** Cifras de resumen a partir de los totales por estado. */
export function cifrasSolicitudes(totales) {
  const { REVISION, ESPERANDO_PAGO, PAGO_CONFIRMADO, APROBADA, RECHAZADA } = totales;
  const tramite = ESPERANDO_PAGO + PAGO_CONFIRMADO;
  const total = REVISION + tramite + APROBADA + RECHAZADA;
  return [
    {
      label: 'En revisión',
      value: REVISION,
      icon: Clock,
      accent: 'ambar',
      trendText: 'Primera respuesta',
    },
    {
      label: 'En trámite',
      value: tramite,
      icon: ListChecks,
      accent: 'petroleo',
      trendText: 'Pago de publicación',
    },
    {
      label: 'Aprobadas',
      value: APROBADA,
      parte: total ? APROBADA / total : 0,
      accent: 'verde',
      trendText: total === 1 ? 'de 1 enviada' : `de ${total} enviadas`,
    },
    {
      label: 'Rechazadas',
      value: RECHAZADA,
      icon: XCircle,
      accent: 'rosa',
      trendText: 'Con su motivo',
    },
  ];
}
