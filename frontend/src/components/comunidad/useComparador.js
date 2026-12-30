import { useState } from 'react';
import { useToast } from '../ui/Toast.jsx';

export const MAX_COMPARAR = 3;

/** Rifas marcadas para comparar, hasta tres. */
export function useComparador() {
  const toast = useToast();
  const [elegidas, setElegidas] = useState([]);
  const estaElegida = (rifaId) => elegidas.some((r) => r.rifaId === rifaId);

  function alternar(rifa) {
    if (estaElegida(rifa.rifaId)) {
      setElegidas(elegidas.filter((r) => r.rifaId !== rifa.rifaId));
    } else if (elegidas.length >= MAX_COMPARAR) {
      toast.info('Ya elegiste tres rifas', 'Quita una de la barra para comparar otra.');
    } else {
      setElegidas([...elegidas, rifa]);
    }
  }

  return { elegidas, estaElegida, alternar, vaciar: () => setElegidas([]) };
}
