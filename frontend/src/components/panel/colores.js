/** Clases de cada color del panel. Los tres del logo se reparten por turnos. */
const COLORES = {
  verde: {
    acento: 'acento-verde',
    icono: 'bg-linear-to-br from-emerald-400 to-verde text-tinta',
    borde: 'border-b-verde',
    suave: 'bg-verde/15 text-verde-oscuro',
    halo: 'bg-verde/35',
    trazo: 'stroke-verde',
  },
  ambar: {
    acento: 'acento-ambar',
    icono: 'bg-linear-to-br from-amber-300 to-ambar text-tinta',
    borde: 'border-b-ambar',
    suave: 'bg-ambar/20 text-ambar-oscuro',
    halo: 'bg-ambar/40',
    trazo: 'stroke-ambar',
  },
  petroleo: {
    acento: 'acento-petroleo',
    icono: 'bg-linear-to-br from-teal-600 to-petroleo-oscuro text-white',
    borde: 'border-b-petroleo',
    suave: 'bg-petroleo/10 text-petroleo-oscuro',
    halo: 'bg-petroleo/30',
    trazo: 'stroke-petroleo',
  },
  rosa: {
    acento: 'acento-petroleo',
    icono: 'bg-linear-to-br from-rose-500 to-rose-700 text-white',
    borde: 'border-b-rose-500',
    suave: 'bg-rose-50 text-rose-700',
    halo: 'bg-rose-400/25',
    trazo: 'stroke-rose-500',
  },
};

const ALIAS = {
  emerald: 'verde',
  amber: 'ambar',
  sky: 'petroleo',
  teal: 'petroleo',
  indigo: 'petroleo',
  slate: 'petroleo',
  rose: 'rosa',
};

export const TURNOS = ['verde', 'ambar', 'petroleo'];

export function colorPanel(nombre) {
  return COLORES[ALIAS[nombre] || nombre] || COLORES.petroleo;
}
