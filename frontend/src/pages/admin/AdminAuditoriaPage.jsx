import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, CalendarClock, ClipboardList, CreditCard, Eye, Gift, History, RefreshCw, Settings2, Tag, UserRound } from 'lucide-react';
import { ACCIONES, ENTIDADES, legible, nombreEntidad } from '../../components/admin/etiquetas.js';
import { EventoModal } from '../../components/admin/EventoModal.jsx';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { getAuditoriaApi } from '../../features/panel/panelApi.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';

const POR_PAGINA = 12;
const INICIAL = { entidad: '', accion: '', desde: '', hasta: '' };

/** Los días elegidos se cuentan en hora de Bolivia. */
function aConsulta({ entidad, accion, desde, hasta }) {
  return {
    ...(entidad && { entidad }),
    ...(accion && { accion }),
    ...(desde && { desde: `${desde}T00:00:00-04:00` }),
    ...(hasta && { hasta: `${hasta}T23:59:59-04:00` }),
  };
}

async function contarEventos() {
  const contar = (filtro) =>
    getAuditoriaApi({ page: 1, limit: 1, ...filtro }).then((r) => r.pagination.total);
  const [total, pagos, solicitudes, rifas] = await Promise.all([
    contar(),
    contar({ entidad: 'pago' }),
    contar({ entidad: 'rifa_solicitada' }),
    contar({ entidad: 'rifa' }),
  ]);
  return { total, pagos, solicitudes, rifas };
}

/** Lo más útil del detalle en una línea. */
function resumir({ detalle }) {
  if (!detalle) return '—';
  const { motivo, observacion, numeros, monto, a, numeroTicket, ganadores } = detalle;
  if (motivo || observacion) return motivo || observacion;
  if (monto) return `${formatearBs(monto)}${numeros ? `, números ${[numeros].flat().join(', ')}` : ''}`;
  if (a) return `Pasó a «${legible(a)}»`;
  if (numeroTicket) return `Número ${numeroTicket}`;
  if (ganadores) return `Ganó el ${ganadores.map((g) => g.numeroTicket).join(', ')}`;
  return '—';
}

export function AdminAuditoriaPage() {
  const queryClient = useQueryClient();
  const [filtros, setFiltros] = useState(INICIAL);
  const [page, setPage] = useState(1);
  const [viendo, setViendo] = useState(null);
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['admin-auditoria', { ...filtros, page }],
    queryFn: () => getAuditoriaApi({ page, limit: POR_PAGINA, ...aConsulta(filtros) }),
    placeholderData: keepPreviousData,
  });
  const { data: cifras } = useQuery({
    queryKey: ['admin-auditoria', 'cifras'],
    queryFn: contarEventos,
  });

  const filtrar = (campo) => (valor) => {
    setFiltros((f) => ({ ...f, [campo]: valor }));
    setPage(1);
  };

  const columnas = [
    {
      key: 'fecha',
      label: 'Fecha',
      icon: CalendarClock,
      cellClassName: 'whitespace-nowrap tabular-nums',
      render: (e) => formatearFecha(e.fecha),
    },
    {
      key: 'accion',
      label: 'Acción',
      icon: Activity,
      render: (e) => {
        const [texto, color] = ACCIONES[e.accion] || [legible(e.accion), 'slate'];
        return <Badge color={color}>{texto}</Badge>;
      },
    },
    {
      key: 'entidad',
      label: 'Registro',
      icon: Tag,
      cellClassName: 'whitespace-nowrap',
      render: (e) => (
        <strong>
          {nombreEntidad(e.entidad)} n.º {e.entidadId}
        </strong>
      ),
    },
    {
      key: 'usuario',
      label: 'Quién',
      icon: UserRound,
      render: (e) => (e.usuario ? `@${e.usuario.alias}` : 'Sistema'),
    },
    {
      key: 'detalle',
      label: 'Detalle',
      icon: ClipboardList,
      render: (e) => <span className="mx-auto block max-w-64 truncate">{resumir(e)}</span>,
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (e) => (
        <RowActions>
          <RowActionButton icon={Eye} title="Ver el detalle" tone="view" onClick={() => setViendo(e)} />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={History}
        sobre="Sistema"
        title="Auditoría"
        resalte="de acciones"
        subtitle="Quién aprobó, cobró, sorteó o anuló, y cuándo lo hizo."
        actions={
          <Button
            variant="amber"
            loading={isFetching}
            onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-auditoria'] })}
          >
            {!isFetching && <RefreshCw />} Actualizar
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Acciones', value: cifras?.total ?? 0, icon: History, trendText: 'Registradas en total' },
          { label: 'Pagos', value: cifras?.pagos ?? 0, icon: CreditCard, trendText: 'Confirmados o rechazados' },
          { label: 'Solicitudes', value: cifras?.solicitudes ?? 0, icon: ClipboardList, trendText: 'Cambios de estado' },
          { label: 'Rifas', value: cifras?.rifas ?? 0, icon: Gift, trendText: 'Sorteos y extensiones' },
        ]}
      />
      <PanelFilterBar
        hasActiveFilters={filtros !== INICIAL}
        onResetFilters={() => {
          setFiltros(INICIAL);
          setPage(1);
        }}
        selects={[
          {
            label: 'Registro',
            value: filtros.entidad,
            onChange: filtrar('entidad'),
            options: [
              { value: '', label: 'Todos' },
              ...Object.entries(ENTIDADES).map(([value, label]) => ({ value, label })),
            ],
          },
          {
            label: 'Acción',
            value: filtros.accion,
            onChange: filtrar('accion'),
            options: [
              { value: '', label: 'Todas' },
              ...Object.entries(ACCIONES).map(([value, [label]]) => ({ value, label })),
            ],
          },
        ]}
        rightActions={
          <div className="grid min-w-72 flex-[2] grid-cols-2 gap-2.5">
            {[
              ['desde', 'Desde', { max: filtros.hasta || undefined }],
              ['hasta', 'Hasta', { min: filtros.desde || undefined }],
            ].map(([campo, label, limites]) => (
              <Input
                key={campo}
                type="date"
                name={campo}
                label={label}
                value={filtros[campo]}
                onChange={(e) => filtrar(campo)(e.target.value)}
                {...limites}
              />
            ))}
          </div>
        }
      />
      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          title="Historial de acciones"
          subtitle="De la más reciente a la más antigua"
          icon={History}
          columns={columnas}
          data={data?.items}
          loading={isPending}
          rowKey="auditoriaId"
          page={page}
          totalPages={data?.pagination.totalPages}
          total={data?.pagination.total}
          pageSize={POR_PAGINA}
          itemLabel="acciones"
          onPageChange={setPage}
          emptyTitle="Sin acciones registradas"
          emptyDescription="Prueba con otras fechas u otros filtros."
        />
      )}
      {viendo && <EventoModal evento={viendo} onClose={() => setViendo(null)} />}
    </>
  );
}
