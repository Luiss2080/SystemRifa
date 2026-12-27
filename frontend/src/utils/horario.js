/** Horas de atención por día de la semana (0 es domingo), en hora de Bolivia: [abre, cierra]. */
export const HORARIO = [null, [8, 19], [8, 19], [8, 19], [8, 19], [8, 19], [8, 14]];

/** Día de la semana en Bolivia y si ahora mismo hay atención. Bolivia es siempre UTC-4. */
export function atencionAhora(ahora = Date.now()) {
  const local = new Date(ahora - 4 * 3_600_000);
  const dia = local.getUTCDay();
  const turno = HORARIO[dia];
  const hora = local.getUTCHours();
  return { dia, abierto: Boolean(turno) && hora >= turno[0] && hora < turno[1] };
}
