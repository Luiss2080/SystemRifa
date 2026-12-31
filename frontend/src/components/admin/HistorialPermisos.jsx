import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Activity, CalendarClock, History, KeyRound, UserCheck, Users } from 'lucide-react';
import { getHistorialPermisosApi } from '../../features/panel/panelApi.js';
import { formatearFecha } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { DataTable } from '../ui/DataTable.jsx';
import { ErrorState } from '../ui/Feedback.jsx';
import { Select } from '../ui/Select.jsx';
import { legible, nombrePermiso, nombreRol, OPERACIONES } from './etiquetas.js';

const POR_PAGINA = 10;

const COLUMNAS = [
  { key: 'fecha', label: 'Fecha', icon: CalendarClock, render: (r) => formatearFecha(r.fecha) },
  {
    key: 'operacion',
    label: 'Cambio',
    icon: Activity,
    render: (r) => {
      const [texto, color] = OPERACIONES[r.operacion] || [legible(r.operacion), 'slate'];
      return <Badge color={color}>{texto}</Badge>;
    },
  },
  {
    key: 'objetivo',
    label: 'Rol o cuenta',
    icon: Users,
    render: (r) => (
      <strong>{r.afectado ? `@${r.afectado.alias}` : r.rol ? nombreRol(r.rol.nombre) : 'Rol eliminado'}</strong>
    ),
  },
  {
    key: 'detalle',
    label: 'Qué se cambió',
    icon: KeyRound,
    render: (r) => (r.permiso && nombrePermiso(r.permiso)) || (r.rol ? `Rol ${nombreRol(r.rol.nombre)}` : '—'),
  },
  {
    key: 'admin',
    label: 'Lo hizo',
    icon: UserCheck,
    render: (r) => (r.admin ? `@${r.admin.alias}` : '—'),
  },
];

/** Cambios de roles y permisos, del más reciente al más antiguo. */
export function HistorialPermisos() {
  const [page, setPage] = useState(1);
  const [porPagina, setPorPagina] = useState(POR_PAGINA);
  const [operacion, setOperacion] = useState('');
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-historial-permisos', { page, operacion, porPagina }],
    queryFn: () =>
      getHistorialPermisosApi({ page, limit: porPagina, ...(operacion && { operacion }) }),
    placeholderData: keepPreviousData,
  });

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <DataTable
      title="Historial de accesos"
      subtitle="Quién dio o quitó cada permiso"
      icon={History}
      actions={
        <Select
          size="sm"
          aria-label="Tipo de cambio"
          value={operacion}
          onValueChange={(valor) => {
            setOperacion(valor);
            setPage(1);
          }}
          options={[
            { value: '', label: 'Todos los cambios' },
            ...Object.entries(OPERACIONES).map(([value, [label]]) => ({ value, label })),
          ]}
        />
      }
      columns={COLUMNAS}
      data={data?.items}
      loading={isPending}
      rowKey="historialId"
      page={page}
      totalPages={data?.pagination.totalPages}
      total={data?.pagination.total}
      pageSize={porPagina}
      onPageSizeChange={(cantidad) => {
        setPorPagina(cantidad);
        setPage(1);
      }}
      onPageChange={setPage}
      itemLabel="cambios"
      emptyTitle="Sin cambios registrados"
      emptyDescription="Aquí aparecerán los roles y permisos que se asignen o quiten."
    />
  );
}
