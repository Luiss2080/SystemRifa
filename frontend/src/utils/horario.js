export const formatoHora = (h) => `${String(h).padStart(2, '0')}:00`;

/** Turno de cada día de la semana (0 es domingo): `[abre, cierra]` o `null`. */
export function turnosDeSemana({ semana, sabado, domingo }) {
  return [domingo, semana, semana, semana, semana, semana, sabado];
}

/** «Lunes a viernes, 08:00 a 19:00. Sábados, 08:00 a 14:00.» */
export function textoHorario({ semana, sabado, domingo }) {
  const dias = [
    ['Lunes a viernes', semana],
    ['Sábados', sabado],
    ['Domingos', domingo],
  ];
  return (
    dias
      .filter(([, turno]) => turno)
      .map(([dia, [abre, cierra]]) => `${dia}, ${formatoHora(abre)} a ${formatoHora(cierra)}.`)
      .join(' ') || 'Sin horario de atención por ahora.'
  );
}

/** Día de la semana en Bolivia y si ahora mismo hay atención. Bolivia es siempre UTC-4. */
export function atencionAhora(horario, ahora = Date.now()) {
  const local = new Date(ahora - 4 * 3_600_000);
  const dia = local.getUTCDay();
  const turno = turnosDeSemana(horario)[dia];
  const hora = local.getUTCHours();
  return { dia, abierto: Boolean(turno) && hora >= turno[0] && hora < turno[1] };
}
