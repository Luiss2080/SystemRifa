/** Recuerda en este navegador lo que ya se mostró, para no repetirlo. */
export function yaVisto(clave) {
  try {
    return localStorage.getItem(clave) === '1';
  } catch {
    // Sin almacenamiento no se podría recordar el cierre: mejor no mostrarlo.
    return true;
  }
}

export function marcarVisto(clave) {
  try {
    localStorage.setItem(clave, '1');
  } catch {
    // Sin almacenamiento no hay nada que recordar.
  }
}
