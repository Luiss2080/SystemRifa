const CLAVE = 'rifas:correo';

/** Correo del último ingreso, si la persona pidió recordarlo. La contraseña nunca se guarda. */
export function leerCorreo() {
  try {
    return localStorage.getItem(CLAVE) || '';
  } catch {
    return '';
  }
}

export function guardarCorreo(correo) {
  try {
    if (correo) localStorage.setItem(CLAVE, correo);
    else localStorage.removeItem(CLAVE);
  } catch {
    // Sin almacenamiento solo se pierde la comodidad.
  }
}
