export const MAX_IMAGEN_BYTES = 400 * 1024;

/** Comprueba los primeros bytes: el tipo declarado por el navegador no basta. */
const FIRMAS = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a',
  'image/webp': (b) =>
    b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP'
};

/**
 * Convierte una data URL en `{ mime, bytes }`, o `null` si no es una foto JPG, PNG o WebP válida.
 * @param {string} dataUrl
 */
export function leerImagen(dataUrl) {
  const [, mime, base64] = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl) ?? [];
  if (!mime) return null;
  const bytes = Buffer.from(base64, 'base64');
  return FIRMAS[mime](bytes) ? { mime, bytes } : null;
}
