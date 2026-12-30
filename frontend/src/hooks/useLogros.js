import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { calcularLogros } from '../datos/logros.js';
import { getMisLogros } from '../features/comunidad/comunidadApi.js';

/** Actividad real de la cuenta y las insignias que le corresponden. */
export function useLogros() {
  const consulta = useQuery({ queryKey: ['mis-logros'], queryFn: getMisLogros });
  const actividad = consulta.data?.actividad;
  const resumen = useMemo(() => actividad && calcularLogros(actividad), [actividad]);
  return { consulta, actividad, resumen };
}
