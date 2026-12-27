/** Fotos de uso libre de `public/fotos`. Autores y licencias en `creditos.json`, en esa carpeta. */
const foto = (nombre) => `/fotos/${nombre}.webp`;

export const FOTOS = {
  sorteo: foto('sorteo'),
  voluntarios: foto('voluntarios'),
  ambiente: foto('ambiente'),
};

const POR_TEMA = {
  animales: foto('animales'),
  salud: foto('salud'),
  ambiente: foto('ambiente'),
  alimento: foto('alimento'),
  educacion: foto('educacion'),
  hogar: foto('hogar'),
};

export function fotoCausa(tema) {
  return POR_TEMA[tema] || FOTOS.voluntarios;
}
