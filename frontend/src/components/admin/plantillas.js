import { Bell, CircleCheck, CircleX, ClipboardList, Clock, CreditCard, PartyPopper, Ticket, Trophy, UserPlus } from 'lucide-react';

/** Cada variable con su significado y un ejemplo para la vista previa. */
export const VARIABLES = {
  nombre: ['Nombre', 'Ana'],
  alias: ['Alias', 'anasolidaria'],
  nombreRifa: ['Rifa', 'Rifa Pro Hogar'],
  estado: ['Estado', 'ESPERANDO_PAGO'],
  observacion: ['Observación', 'Falta la foto del premio'],
  numeros: ['Números', '12, 24, 77'],
  minutos: ['Minutos', '15'],
  monto: ['Monto', '50.00'],
  motivo: ['Motivo', 'La referencia no coincide'],
  numeroGanador: ['Número ganador', '77'],
  premio: ['Premio', 'Bicicleta montañera'],
};

export const nombreVariable = (v) => VARIABLES[v]?.[0] || v;

const EVENTOS = {
  BIENVENIDA: ['Bienvenida', UserPlus, 'verde'],
  NUEVA_SOLICITUD: ['Nueva solicitud', ClipboardList, 'petroleo'],
  SOLICITUD_RECIBIDA: ['Solicitud recibida', ClipboardList, 'petroleo'],
  SOLICITUD_ACTUALIZADA: ['Solicitud actualizada', ClipboardList, 'ambar'],
  SOLICITUD_APROBADA: ['Solicitud aprobada', CircleCheck, 'verde'],
  SOLICITUD_RECHAZADA: ['Solicitud rechazada', CircleX, 'rosa'],
  TICKET_RESERVADO: ['Números reservados', Ticket, 'ambar'],
  RESERVA_VENCIDA: ['Reserva vencida', Clock, 'rosa'],
  NUEVO_PAGO: ['Nuevo pago', CreditCard, 'petroleo'],
  PAGO_CONFIRMADO: ['Pago confirmado', CircleCheck, 'verde'],
  PAGO_RECHAZADO: ['Pago rechazado', CircleX, 'rosa'],
  SORTEO_REALIZADO: ['Sorteo realizado', Trophy, 'ambar'],
  GANADOR: ['Número ganador', PartyPopper, 'ambar'],
};

/** Nombre, icono y color del evento. Los creados a mano usan su código como nombre. */
export function evento(codigo) {
  const [nombre, icono, color] = EVENTOS[codigo] || [null, Bell, 'petroleo'];
  const propio = codigo.replace(/_/g, ' ').toLowerCase();
  return {
    nombre: nombre || propio.charAt(0).toUpperCase() + propio.slice(1) || 'Evento nuevo',
    icono,
    color,
  };
}

/** Corta el texto en partes; las variables llevan `clave` y si están admitidas. */
export function partes(texto, admitidas) {
  return texto.split(/(\{[a-zA-Z0-9_]+\})/).map((parte) => {
    const clave = /^\{(\w+)\}$/.exec(parte)?.[1];
    if (!clave) return { texto: parte };
    return { texto: VARIABLES[clave]?.[1] ?? clave, clave, valida: admitidas.includes(clave) };
  });
}

export function variablesInvalidas(texto, admitidas) {
  return partes(texto, admitidas)
    .filter(({ clave, valida }) => clave && !valida)
    .map(({ clave }) => `{${clave}}`);
}
