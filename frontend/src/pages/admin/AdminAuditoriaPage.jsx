import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Activity, BarChart3, CalendarClock, ClipboardList, CreditCard, Eye, Gift, History, Settings2, Tag, UserRound } from 'lucide-react';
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
import { formatearBs, formatearFecha, parteDe } from '../../utils/format.js';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { useEstadoUrl } from '../../hooks/useEstadoUrl.js';
import { todasLasPaginas } from '../../features/rifas/todasLasPaginas.js';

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

/** Registros con más movimiento: son las pestañas y las cifras. */
const REGISTROS = [
  { value: 'pago', label: 'Pagos' },
  { value: 'rifa_solicitada', label: 'Solicitudes' },
  { value: 'rifa', label: 'Rifas' },
  { value: 'usuario', label: 'Usuarios' },
];

async function contarEventos() {
  const contar = (filtro) =>
    getAuditoriaApi({ page: 1, limit: 1, ...filtro }).then((r) => r.pagination.total);
  const [total, ...cantidades] = await Promise.all([
    contar(),
    ...REGISTROS.map(({ value }) => contar({ entidad: value })),
  ]);
  return { total, por: Object.fromEntries(REGISTROS.map(({ value }, i) => [value, cantidades[i]])) };
}

/** Lo más útil del detalle en una línea. */
function resumir({ detalle }) {
  if (!detalle) return '—';
  const { motivo, observacion, numeros, monto, a, estadoNuevo, numeroTicket, ganadores } = detalle;
  if (motivo || observacion) return motivo || observacion;
  if (monto) return `${formatearBs(monto)}${numeros ? `, números ${[numeros].flat().join(', ')}` : ''}`;
  if (a || estadoNuevo) return `Pasó a «${legible(a || estadoNuevo)}»`;
  if (numeroTicket) return `Número ${numeroTicket}`;
  if (ganadores) return `Ganó el ${ganadores.map((g) => g.numeroTicket).join(', ')}`;
  return '—';
}

export function AdminAuditoriaPage() {
  const [filtros, setFiltros] = useEstadoUrl(INICIAL);
  const [page, setPage] = useState(1);
  const [porPagina, setPorPagina] = useState(POR_PAGINA);
  const [viendo, setViendo] = useState(null);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-auditoria', { ...filtros, page, porPagina }],
    queryFn: () => getAuditoriaApi({ page, limit: porPagina, ...aConsulta(filtros) }),
    placeholderData: keepPreviousData,
  });
  const { data: cifras } = useQuery({
    queryKey: ['admin-auditoria', 'cifras'],
    queryFn: contarEventos,
  });

  const { total = 0, por = {} } = cifras ?? {};
  const cifra = (entidad, datos) => ({
    ...datos,
    value: por[entidad] ?? 0,
    trendText: `de ${total} acciones`,
    parte: parteDe(por[entidad], total),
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
      csv: (e) => formatearFecha(e.fecha),
      render: (e) => {
        const [dia, hora] = formatearFecha(e.fecha).split(', ');
        return <Identidad icono={CalendarClock} titulo={dia} apoyo={hora} ancho="sm" />;
      },
    },
    {
      key: 'accion',
      label: 'Acción',
      icon: Activity,
      csv: (e) => (ACCIONES[e.accion] ?? [legible(e.accion)])[0],
      render: (e) => {
        const [texto, color] = ACCIONES[e.accion] || [legible(e.accion), 'slate'];
        return <Badge color={color}>{texto}</Badge>;
      },
    },
    {
      key: 'entidad',
      label: 'Registro',
      icon: Tag,
      csv: (e) => `${nombreEntidad(e.entidad)} n.º ${e.entidadId}`,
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
      csv: (e) => (e.usuario ? `@${e.usuario.alias}` : 'Sistema'),
      render: (e) => (e.usuario ? `@${e.usuario.alias}` : 'Sistema'),
    },
    {
      key: 'detalle',
      label: 'Detalle',
      icon: ClipboardList,
      csv: resumir,
      render: (e) => <span className="mx-auto block max-w-52 line-clamp-2">{resumir(e)}</span>,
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
        title="Auditoría"
        resalte="de acciones"
        subtitle="Quién aprobó, cobró, sorteó o anuló, y cuándo lo hizo."
        actions={
          <Button to="/admin/reportes" variant="amber">
            <BarChart3 /> Ver reportes
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Acciones', value: total, icon: History, trendText: 'Registradas en total', texto: 'Desde que se creó el sistema' },
          cifra('pago', { label: 'Sobre pagos', icon: CreditCard, texto: 'Confirmados o rechazados' }),
          cifra('rifa_solicitada', { label: 'Sobre solicitudes', icon: ClipboardList, texto: 'Cambios de estado' }),
          cifra('rifa', { label: 'Sobre rifas', icon: Gift, texto: 'Sorteos, cierres y extensiones' }),
        ]}
      />
      <PanelFilterBar
        conteos={{ '': total, ...por }}
        csv={{ nombre: 'auditoria', columnas, filas: () => todasLasPaginas((p) => getAuditoriaApi({ ...p, ...aConsulta(filtros) })) }}
        hasActiveFilters={filtros !== INICIAL}
        onResetFilters={() => {
          setFiltros(INICIAL);
          setPage(1);
        }}
        selects={[
          {
            label: 'Más frecuentes',
            pestana: true,
            value: filtros.entidad,
            onChange: filtrar('entidad'),
            options: [{ value: '', label: 'Todas' }, ...REGISTROS],
          },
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
      >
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
      </PanelFilterBar>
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
          pageSize={porPagina}
          onPageSizeChange={(cantidad) => {
            setPorPagina(cantidad);
            setPage(1);
          }}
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
