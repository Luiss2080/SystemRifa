import { useEffect, useRef } from 'react';

/** Cierra un menú al pulsar fuera de él o con Escape. Devuelve la referencia del contenedor. */
export function useCierre(abierto, cerrar) {
  const ref = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const alPulsar = (e) => {
      if (!ref.current?.contains(e.target)) cerrar();
    };
    const alTeclear = (e) => {
      if (e.key === 'Escape') cerrar();
    };
    document.addEventListener('pointerdown', alPulsar);
    document.addEventListener('keydown', alTeclear);
    return () => {
      document.removeEventListener('pointerdown', alPulsar);
      document.removeEventListener('keydown', alTeclear);
    };
  }, [abierto, cerrar]);

  return ref;
}
