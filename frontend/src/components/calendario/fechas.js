import { Clock, Flag, Rocket, Trophy } from 'lucide-react';

const DIA_MS = 86_400_000;
const LARGO_GRILLA = 42;

/** Qué pasa en cada fecha, con su icono y color. */
export const TIPOS = {
  INICIO: { texto: 'Inicio', plural: 'Inicios', detalle: 'Abre la venta de números', icon: Rocket, punto: 'bg-verde', suave: 'bg-verde/15 text-verde-oscuro', icono: 'bg-verde text-tinta' },
  CIERRE: { texto: 'Cierre', plural: 'Cierres', detalle: 'Termina la venta y se puede sortear', icon: Flag, punto: 'bg-ambar', suave: 'bg-ambar/25 text-ambar-oscuro', icono: 'bg-ambar text-tinta' },
  SORTEO: { texto: 'Sorteo', plural: 'Sorteos', detalle: 'Sorteo realizado', icon: Trophy, punto: 'bg-petroleo', suave: 'bg-petroleo/10 text-petroleo-oscuro', icono: 'bg-petroleo text-white' },
  RESERVA: { texto: 'Reserva', plural: 'Reservas', detalle: 'Vence sin pago', icon: Clock, punto: 'bg-rose-600', suave: 'bg-rose-50 text-rose-700', icono: 'bg-rose-600 text-white' },
};

/** Los días se tratan como texto AAAA-MM-DD en hora de Bolivia, que siempre es UTC-4. */
export const diaDe = (fecha) =>
  new Date(new Date(fecha).getTime() - 4 * 3_600_000).toISOString().slice(0, 10);

const aFecha = (dia) => new Date(`${dia}T04:00:00Z`);
const formato = (opciones) => {
  const intl = new Intl.DateTimeFormat('es-BO', { timeZone: 'America/La_Paz', ...opciones });
  return (dia) => intl.format(aFecha(dia));
};

export const nombreMes = formato({ month: 'long', year: 'numeric' });
export const nombreDia = formato({ weekday: 'long', day: 'numeric', month: 'long' });

const fmtHora = new Intl.DateTimeFormat('es-BO', {
  timeZone: 'America/La_Paz',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
export const horaDe = (fecha) => fmtHora.format(new Date(fecha));

/** Primer día del mes que está `paso` meses después. */
export function moverMes(dia, paso) {
  const [ano, mes] = dia.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1 + paso, 1)).toISOString().slice(0, 10);
}

/** Las seis semanas que muestran un mes, de lunes a domingo, y el rango para la API. */
export function grillaMes(mes) {
  const primero = aFecha(mes);
  const desde = primero.getTime() - ((primero.getUTCDay() + 6) % 7) * DIA_MS;
  return {
    dias: Array.from({ length: LARGO_GRILLA }, (_, i) => diaDe(desde + i * DIA_MS)),
    rango: {
      desde: new Date(desde).toISOString(),
      hasta: new Date(desde + LARGO_GRILLA * DIA_MS).toISOString(),
    },
  };
}
