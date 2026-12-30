import { HandCoins, HeartHandshake, Megaphone, TrendingUp } from 'lucide-react';

/** Tipos de novedad que admite la API, con su nombre, icono y color. */
export const TIPOS_NOVEDAD = [
  { id: 'AVANCE', texto: 'Avance', plural: 'Avances', icono: TrendingUp, acento: 'acento-verde' },
  { id: 'ENTREGA', texto: 'Entrega', plural: 'Entregas', icono: HandCoins, acento: 'acento-ambar' },
  { id: 'AGRADECIMIENTO', texto: 'Agradecimiento', plural: 'Gracias', icono: HeartHandshake, acento: 'acento-petroleo' },
  { id: 'ANUNCIO', texto: 'Anuncio', plural: 'Anuncios', icono: Megaphone, acento: 'acento-verde' },
];

export function tipoNovedad(id) {
  return TIPOS_NOVEDAD.find((t) => t.id === id) ?? TIPOS_NOVEDAD[0];
}
