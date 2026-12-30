import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/ui/Toast.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import {
  getFavoritas,
  guardarFavorita,
  quitarFavorita,
} from '../features/comunidad/comunidadApi.js';
import { extraerErrorApi } from '../utils/apiError.js';

const CLAVE = ['favoritas'];
const NINGUNA = [];

/** Rifas guardadas por la persona. El corazón cambia al instante y se corrige si la API falla. */
export function useFavoritas() {
  const { autenticado } = useAuth();
  const cliente = useQueryClient();
  const toast = useToast();
  const consulta = useQuery({ queryKey: CLAVE, queryFn: getFavoritas, enabled: autenticado });
  const items = (autenticado && consulta.data?.items) || NINGUNA;

  const cambio = useMutation({
    mutationFn: ({ rifa, guardar }) =>
      guardar ? guardarFavorita(rifa.rifaId) : quitarFavorita(rifa.rifaId),
    onMutate: async ({ rifa, guardar }) => {
      await cliente.cancelQueries({ queryKey: CLAVE });
      const antes = cliente.getQueryData(CLAVE);
      cliente.setQueryData(CLAVE, (actual) => {
        const resto = (actual?.items ?? []).filter((r) => r.rifaId !== rifa.rifaId);
        return { items: guardar ? [rifa, ...resto] : resto };
      });
      return { antes };
    },
    onSuccess: (_, { rifa, guardar }) =>
      guardar
        ? toast.success('Guardada en favoritas', rifa.nombre)
        : toast.info('Quitada de favoritas', rifa.nombre),
    onError: (err, _, contexto) => {
      cliente.setQueryData(CLAVE, contexto?.antes);
      toast.error('No se pudo guardar el cambio', extraerErrorApi(err).message);
    },
    onSettled: () => {
      cliente.invalidateQueries({ queryKey: CLAVE });
      cliente.invalidateQueries({ queryKey: ['mis-logros'] });
    },
  });

  const esFavorita = (rifaId) => items.some((r) => r.rifaId === rifaId);
  return {
    consulta,
    items,
    esFavorita,
    ocupado: cambio.isPending,
    alternar: (rifa) => cambio.mutate({ rifa, guardar: !esFavorita(rifa.rifaId) }),
  };
}
