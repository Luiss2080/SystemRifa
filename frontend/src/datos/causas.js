import { Dog, GraduationCap, HandHeart, HeartPulse, House, Soup, TreePine } from 'lucide-react';
import { sinTildes } from '../utils/format.js';

/** Temas para agrupar las causas. El orden importa: gana el primero que coincide. */
export const TEMAS_CAUSA = [
  { id: 'animales', texto: 'Animales', icono: Dog, acento: 'acento-ambar', patron: /albergue|animal|canin|perr|mascota/ },
  { id: 'salud', texto: 'Salud', icono: HeartPulse, acento: 'acento-petroleo', patron: /salud|medic|hospital|rehabilit|oncolog/ },
  { id: 'alimento', texto: 'Alimentación', icono: Soup, acento: 'acento-verde', patron: /comedor|aliment|nutri|racion/ },
  { id: 'ambiente', texto: 'Ambiente', icono: TreePine, acento: 'acento-verde', patron: /reforest|bosque|chiquitan|arbol|vivero/ },
  { id: 'educacion', texto: 'Educación', icono: GraduationCap, acento: 'acento-petroleo', patron: /educa|beca|escuela|colegio|robot/ },
  { id: 'hogar', texto: 'Hogares', icono: House, acento: 'acento-ambar', patron: /hogar|abuel|adulto|anciano/ },
];

const OTRAS = { id: 'otras', texto: 'Solidaridad', icono: HandHeart, acento: 'acento-verde' };

export function temaCausa({ nombre, descripcion }) {
  const porNombre = TEMAS_CAUSA.find(({ patron }) => patron.test(sinTildes(nombre)));
  return porNombre || TEMAS_CAUSA.find(({ patron }) => patron.test(sinTildes(descripcion))) || OTRAS;
}
