import { useCallback, useSyncExternalStore } from 'react';

/** Si la pantalla cumple una condición, por ejemplo `(min-width: 64rem)`. */
export function useMedia(condicion) {
  const suscribir = useCallback(
    (avisar) => {
      const consulta = window.matchMedia(condicion);
      consulta.addEventListener('change', avisar);
      return () => consulta.removeEventListener('change', avisar);
    },
    [condicion]
  );
  return useSyncExternalStore(suscribir, () => window.matchMedia(condicion).matches);
}
