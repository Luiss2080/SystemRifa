import { randomInt } from 'node:crypto';

// Sin caracteres que se confunden al dictarlos: 0/O, 1/l/I.
const LETRAS = 'abcdefghjkmnpqrstuvwxyz';
const NUMEROS = '23456789';

const tomar = (alfabeto, cantidad) =>
  Array.from({ length: cantidad }, () => alfabeto[randomInt(alfabeto.length)]).join('');

/** Contraseña temporal fácil de dictar, por ejemplo `kmtp-4827-xhra`. */
export function crearPasswordTemporal() {
  return [tomar(LETRAS, 4), tomar(NUMEROS, 4), tomar(LETRAS, 4)].join('-');
}
