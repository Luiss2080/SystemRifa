/** Consultas que cambian cuando se modifica una rifa. */
export const clavesRifa = (id) => [
  ['rifa-detalle', String(id)],
  ['rifa-tickets', String(id)],
  ['reporte-rifa', String(id)],
  ['rifa-resultado', String(id)],
  ['mis-rifas'],
  ['gestion'],
];

/** Colores de los bolillos, por turnos. */
export const COLORES_BOLILLO = ['ambar', 'verde', 'petroleo'];

export const pasoCierre = ({ fechaFin }) => new Date(fechaFin) <= new Date();

/** Todavía no llega el cierre y quedan números por pagar: sortear ahora es adelantarlo. */
export const seAdelanta = (rifa) =>
  !pasoCierre(rifa) && rifa.conteos.DISPONIBLE + rifa.conteos.RESERVADO > 0;
