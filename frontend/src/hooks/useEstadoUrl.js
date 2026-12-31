import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Igual que `useState` con un objeto de textos, pero lo elegido queda en la dirección.
 * Así un enlace copiado abre la misma vista. Los valores iniciales no se escriben.
 */
export function useEstadoUrl(inicial) {
  const [parametros, setParametros] = useSearchParams();
  const [valor, setValor] = useState(() => {
    const escritos = Object.keys(inicial).filter((clave) => parametros.has(clave));
    return escritos.length
      ? { ...inicial, ...Object.fromEntries(escritos.map((clave) => [clave, parametros.get(clave)])) }
      : inicial;
  });

  useEffect(() => {
    setParametros(
      (previos) => {
        const nuevos = new URLSearchParams(previos);
        for (const [clave, texto] of Object.entries(valor)) {
          if (texto === inicial[clave]) nuevos.delete(clave);
          else nuevos.set(clave, texto);
        }
        return nuevos.toString() === previos.toString() ? previos : nuevos;
      },
      { replace: true }
    );
    // Solo cuando cambia lo elegido: `setParametros` se renueva en cada navegación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);

  return [valor, setValor];
}

/** La opción elegida, o la primera si la dirección trae un valor que no existe. */
export const opcionValida = (opciones, valor) =>
  opciones.some((o) => String(o.value) === String(valor)) ? valor : opciones[0].value;
