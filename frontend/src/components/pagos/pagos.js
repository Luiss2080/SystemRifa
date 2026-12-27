const METODOS = {
  TRANSFERENCIA_QR: 'Pago por QR',
  TRANSFERENCIA_BANCARIA: 'Transferencia bancaria',
};

/** Nombre legible del método de pago. */
export function nombreMetodo(metodo) {
  if (!metodo) return 'Sin método';
  return METODOS[metodo] || metodo.charAt(0) + metodo.slice(1).toLowerCase().replaceAll('_', ' ');
}

export function nombrePersona(usuario) {
  if (!usuario) return 'Sin datos';
  return [usuario.nombres, usuario.apellidos].filter(Boolean).join(' ') || `@${usuario.alias}`;
}
