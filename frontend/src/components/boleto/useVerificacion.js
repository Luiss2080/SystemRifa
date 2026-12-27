import { useQuery } from '@tanstack/react-query';
import { getDetalleRifa, getResultadoRifa, getTicketsRifa } from '../../features/rifas/publicApi.js';
import { estadoBoleto } from './estadoBoleto.js';

async function verificar(rifaId, numero) {
  const [{ rifa }, { items }] = await Promise.all([getDetalleRifa(rifaId), getTicketsRifa(rifaId)]);
  const finalizada = rifa.estado === 'FINALIZADA';
  const { premios } = finalizada ? await getResultadoRifa(rifaId) : { premios: [] };
  const cerrada = finalizada || new Date(rifa.fechaFin) <= new Date();
  return { rifa, numero, ...estadoBoleto({ numero, tickets: items, premios, cerrada }) };
}

/** Consulta el estado real de un boleto. Espera a tener la rifa y el número. */
export function useVerificacion(rifaId, numero) {
  return useQuery({
    queryKey: ['verificar', String(rifaId), numero],
    queryFn: () => verificar(rifaId, numero),
    enabled: Boolean(rifaId && numero),
    retry: false,
  });
}
