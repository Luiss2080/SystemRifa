/* eslint-disable react-refresh/only-export-components -- son columnas y filtros, no componentes */
import {
  Banknote,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Gift,
  Clock,
  ListChecks,
  XCircle,
} from 'lucide-react';
import { formatearBs, formatearFechaCorta, parteDe } from '../../utils/format.js';
import { Badge, textoEstado } from '../ui/Badge.jsx';
import { Identidad } from '../ui/Identidad.jsx';

/** Filtros, columnas y cifras que comparten «Solicitudes» y «Mis solicitudes». */
export const ESTADOS_SOLICITUD = [
  { value: '', label: 'Todas' },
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
  csv: (s) => s.nombre,
  render: (s) => (
    <Identidad icono={Gift} titulo={s.nombre} apoyo={s.causa?.nombre ?? 'Sin causa asignada'} />
  ),
};

export const columnasSolicitud = [
  {
    key: 'numeros',
    label: 'Números',
    icon: Banknote,
    csv: (s) => `${s.cantidadTickets} a ${formatearBs(s.precioTicket)}`,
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
    csv: (s) => `${formatearFechaCorta(s.fechaInicio)} al ${formatearFechaCorta(s.fechaFin)}`,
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
    csv: (s) => textoEstado(s.estado),
    render: (s) => <Badge estado={s.estado} />,
  },
];

/** Cifras de resumen a partir de los totales por estado. Cada anillo es la parte sobre lo recibido. */
export function cifrasSolicitudes(totales) {
  const { REVISION, ESPERANDO_PAGO, PAGO_CONFIRMADO, APROBADA, RECHAZADA } = totales;
  const tramite = ESPERANDO_PAGO + PAGO_CONFIRMADO;
  const total = REVISION + tramite + APROBADA + RECHAZADA;
  const sobreTotal = (valor) => ({ value: valor, parte: parteDe(valor, total) });
  return [
    {
      label: 'En revisión',
      ...sobreTotal(REVISION),
      icon: Clock,
      accent: 'ambar',
      trendText: REVISION ? 'Falta responder' : 'Todo al día',
      texto: 'Esperan la primera respuesta',
    },
    {
      label: 'En trámite',
      ...sobreTotal(tramite),
      icon: ListChecks,
      accent: 'petroleo',
      trendText: `Con pago: ${PAGO_CONFIRMADO}`,
      texto: 'Pago de publicación',
    },
    {
      label: 'Aprobadas',
      ...sobreTotal(APROBADA),
      icon: CheckCircle2,
      accent: 'verde',
      trendText: `de ${total} enviadas`,
      texto: 'Ya tienen su rifa creada',
    },
    {
      label: 'Rechazadas',
      ...sobreTotal(RECHAZADA),
      icon: XCircle,
      accent: 'rosa',
      trendText: 'Con su motivo',
      texto: 'Se puede enviar otra',
    },
  ];
}
