/**
 * Serializa un valor Decimal de Prisma (o string/número) a string con 2 decimales.
 * @param {import('@prisma/client').Prisma.Decimal | string | number | null | undefined} value
 * @returns {string | null}
 */
export function formatDecimal(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'object' && typeof value.toFixed === 'function') {
    return value.toFixed(2);
  }
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(2) : String(value);
}

/**
 * Monto para textos dirigidos a personas (avisos y correos), al estilo boliviano: «5.215,00».
 * La plantilla ya escribe «Bs» delante. Los datos de la API siguen con punto decimal.
 * @param {import('@prisma/client').Prisma.Decimal | string | number | null | undefined} value
 * @returns {string}
 */
export function montoLegible(value) {
  const [enteros, decimales] = (formatDecimal(value) ?? '0.00').split('.');
  return `${enteros.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${decimales}`;
}
