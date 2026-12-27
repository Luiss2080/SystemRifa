const ZONA = 'America/La_Paz';
const clave = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA });

/** Día de una fecha en Bolivia, como `2026-12-31`. */
export const diaDe = (fecha) => clave.format(new Date(fecha));

/** Mes de hoy, como `2026-12`. */
export const mesActual = () => diaDe(Date.now()).slice(0, 7);

export function moverMes(mes, paso) {
  const [anio, numero] = mes.split('-').map(Number);
  return new Date(Date.UTC(anio, numero - 1 + paso, 1)).toISOString().slice(0, 7);
}

/** Días de las semanas que ocupa un mes, de lunes a domingo, con los vecinos que la completan. */
export function semanasDe(mes) {
  const [anio, numero] = mes.split('-').map(Number);
  const hueco = (new Date(Date.UTC(anio, numero - 1, 1)).getUTCDay() + 6) % 7;
  const largo = new Date(Date.UTC(anio, numero, 0)).getUTCDate();
  const total = Math.ceil((hueco + largo) / 7) * 7;
  return Array.from({ length: total }, (_, i) =>
    new Date(Date.UTC(anio, numero - 1, i - hueco + 1)).toISOString().slice(0, 10)
  );
}

/** Texto de un mes o de un día `aaaa-mm-dd`, sin que cambie por la zona horaria. */
export function textoFecha(dia, opciones) {
  const fecha = new Date(`${dia.length === 7 ? `${dia}-01` : dia}T12:00:00Z`);
  return fecha.toLocaleDateString('es-BO', { timeZone: 'UTC', ...opciones });
}
