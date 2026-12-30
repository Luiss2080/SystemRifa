import { useEffect, useState } from 'react';

/** Milisegundos que faltan hasta una fecha, actualizados cada segundo. */
export function useFalta(isoUtc) {
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return Math.max(0, new Date(isoUtc).getTime() - ahora) || 0;
}
