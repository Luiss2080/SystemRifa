/** Entero al azar entre 0 y `limite - 1`, con el generador criptográfico del navegador y sin sesgo. */
export function azar(limite) {
  const tope = Math.floor(2 ** 32 / limite) * limite;
  const caja = new Uint32Array(1);
  do {
    window.crypto.getRandomValues(caja);
  } while (caja[0] >= tope);
  return caja[0] % limite;
}
