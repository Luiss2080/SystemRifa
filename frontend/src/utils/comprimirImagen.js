/** Un poco menos que los 400 KB que admite la API. */
const MAX_BYTES = 380 * 1024;
const LADOS = [1280, 960, 640];
const CALIDADES = [0.82, 0.7, 0.55, 0.4];

/** Bytes que ocupa el archivo dentro de una data URL en base64. */
export function pesoDataUrl(dataUrl) {
  return Math.floor(((dataUrl.length - dataUrl.indexOf(',') - 1) * 3) / 4);
}

function dibujar(mapa, lado) {
  const escala = Math.min(1, lado / Math.max(mapa.width, mapa.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.max(1, Math.round(mapa.width * escala));
  lienzo.height = Math.max(1, Math.round(mapa.height * escala));
  const ctx = lienzo.getContext('2d');
  // El JPG no tiene transparencia: sin este fondo saldría negra.
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  ctx.drawImage(mapa, 0, 0, lienzo.width, lienzo.height);
  return lienzo;
}

/** Reduce una foto en el navegador hasta que quepa. Al redibujarla también pierde su ubicación GPS. */
export async function comprimirImagen(archivo) {
  let mapa;
  try {
    mapa = await createImageBitmap(archivo);
  } catch {
    throw new Error('No se pudo leer la foto. Usa un archivo JPG, PNG o WebP.');
  }
  try {
    for (const lado of LADOS) {
      const lienzo = dibujar(mapa, lado);
      for (const calidad of CALIDADES) {
        const webp = lienzo.toDataURL('image/webp', calidad);
        // Los navegadores que no escriben WebP devuelven un PNG.
        const url = webp.startsWith('data:image/webp') ? webp : lienzo.toDataURL('image/jpeg', calidad);
        if (pesoDataUrl(url) <= MAX_BYTES) return url;
      }
    }
  } finally {
    mapa.close();
  }
  throw new Error('La foto es demasiado pesada. Prueba con otra.');
}
