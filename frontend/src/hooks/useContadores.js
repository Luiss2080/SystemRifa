import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { getEntregasApi, getPagosAdminApi, getSolicitudesAdminApi } from '../features/panel/panelApi.js';
import { getMisNotificaciones } from '../features/rifas/publicApi.js';

const CADA_MINUTO = 60_000;

/** Casos por atender de cada módulo. Solo consulta lo que la persona puede ver. */
export function useContadores() {
  const { autenticado, tienePermiso } = useAuth();

  const solicitudes = useQuery({
    queryKey: ['contador', 'solicitudes'],
    queryFn: () => getSolicitudesAdminApi({ page: 1, limit: 1, estado: 'REVISION' }),
    enabled: autenticado && tienePermiso('solicitudes', 'revisar'),
    refetchInterval: CADA_MINUTO,
  });
  const pagos = useQuery({
    queryKey: ['contador', 'pagos'],
    queryFn: () => getPagosAdminApi({ page: 1, limit: 1, estado: 'PENDIENTE' }),
    enabled: autenticado && tienePermiso('pagos', 'verificar'),
    refetchInterval: CADA_MINUTO,
  });
  const entregas = useQuery({
    queryKey: ['gestion', 'entregas'],
    queryFn: getEntregasApi,
    enabled: autenticado && tienePermiso('ganadores', 'publicar'),
    refetchInterval: CADA_MINUTO,
  });
  const avisos = useQuery({
    queryKey: ['notificaciones-badge'],
    queryFn: () => getMisNotificaciones({ page: 1, limit: 5 }),
    enabled: autenticado,
    refetchInterval: CADA_MINUTO,
  });

  return {
    solicitudes: solicitudes.data?.pagination?.total ?? 0,
    pagos: pagos.data?.pagination?.total ?? 0,
    entregas: entregas.data?.pendientes ?? 0,
    avisos: avisos.data?.noLeidasCount ?? 0,
    ultimosAvisos: avisos.data?.items ?? [],
  };
}
