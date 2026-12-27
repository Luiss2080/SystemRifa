import { Hourglass, Rocket, Trophy } from 'lucide-react';
import { diaDe } from '../../utils/mes.js';

export const TIPOS = {
  abre: { texto: 'Abre', plural: 'Aperturas', icono: Rocket, acento: 'acento-verde' },
  cierra: { texto: 'Cierra', plural: 'Cierres', icono: Hourglass, acento: 'acento-ambar' },
  sorteo: { texto: 'Se sorteó', plural: 'Sorteos', icono: Trophy, acento: 'acento-petroleo' },
};

/** Une las fechas de las rifas abiertas y de los últimos sorteos en una sola lista ordenada. */
export function reunirEventos(rifas, sorteos) {
  const deRifas = rifas.flatMap((rifa) => {
    const comun = {
      rifa,
      titulo: rifa.nombre,
      detalle: rifa.premios?.[0]?.nombre,
      to: `/rifas/${rifa.rifaId}`,
    };
    return [
      { ...comun, id: `abre-${rifa.rifaId}`, tipo: 'abre', fecha: rifa.fechaInicio },
      { ...comun, id: `cierra-${rifa.rifaId}`, tipo: 'cierra', fecha: rifa.fechaFin },
    ];
  });
  const deSorteos = sorteos.map((s) => ({
    id: `sorteo-${s.sorteoId}`,
    tipo: 'sorteo',
    fecha: s.fechaSorteo,
    titulo: s.nombreRifa,
    detalle: `Ganó el ${s.numeroGanadorPrincipal}`,
    to: `/rifas/${s.rifaId}/resultado`,
  }));
  return [...deRifas, ...deSorteos]
    .map((e) => ({ ...e, dia: diaDe(e.fecha) }))
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
}
