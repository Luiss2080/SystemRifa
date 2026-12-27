import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, Columns3, Gift, Hourglass, PackageCheck, SlidersHorizontal, Table2, Trophy, UserRound, Wallet } from 'lucide-react';
import { TableroEntregas } from '../../components/admin/TableroEntregas.jsx';
import { EntregaModal } from '../../components/organizador/EntregaModal.jsx';
import { CambioVista } from '../../components/panel/CambioVista.jsx';
import { PanelFilterBar, PanelHero, PanelKpiGrid, RowActionButton, RowActions } from '../../components/panel/PanelKit.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { EmptyState, ErrorState, FullPageSpinner } from '../../components/ui/Feedback.jsx';
import { getEntregasApi } from '../../features/panel/panelApi.js';
import { useFiltros } from '../../hooks/useFiltros.js';
import { formatearBs, formatearFecha, sumarMontosBs } from '../../utils/format.js';

const VISTAS = [
  { id: 'tablero', texto: 'Tablero', icon: Columns3 },
  { id: 'tabla', texto: 'Tabla', icon: Table2 },
];
const FILTROS = [
  {
    label: 'Entrega',
    options: [
      { value: '', label: 'Todas' },
      { value: 'pendiente', label: 'Pendientes' },
      { value: 'entregado', label: 'Entregadas' },
    ],
    cumple: (p, v) => p.reclamado === (v === 'entregado'),
  },
];
const ORDENES = [
  { value: 'recientes', label: 'Sorteo más reciente' },
  {
    value: 'antiguos',
    label: 'Sorteo más antiguo',
    comparar: (a, b) => new Date(a.fechaSorteo) - new Date(b.fechaSorteo),
  },
  { value: 'valor', label: 'Mayor valor', comparar: (a, b) => b.valor - a.valor },
];
const campos = (p) => [
  p.nombre,
  p.rifa.nombre,
  p.ganador?.nombre,
  p.ganador?.alias,
  p.numeroTicketGanador,
];

const COLUMNAS = [
  {
    key: 'premio',
    label: 'Premio',
    icon: Gift,
    render: (p) => (
      <>
        <p className="font-extrabold">{p.nombre}</p>
        <p className="text-xs text-tinta/65">{p.rifa.nombre}</p>
      </>
    ),
  },
  {
    key: 'numero',
    label: 'Número',
    icon: Trophy,
    render: (p) => (
      <strong className="rounded-full bg-ambar px-3 py-1 tabular-nums">
        {p.numeroTicketGanador}
      </strong>
    ),
  },
  {
    key: 'ganador',
    label: 'Ganó',
    icon: UserRound,
    render: (p) => (
      <>
        <p className="font-bold whitespace-nowrap">{p.ganador?.nombre}</p>
        <p className="text-xs text-tinta/65">
          {p.reclamado ? `@${p.ganador?.alias}` : p.ganador?.telefono}
        </p>
      </>
    ),
  },
  {
    key: 'valor',
    label: 'Valor',
    icon: Wallet,
    cellClassName: 'whitespace-nowrap tabular-nums',
    render: (p) => (p.valor ? formatearBs(p.valor) : '—'),
  },
  {
    key: 'sorteo',
    label: 'Sorteo',
    icon: CalendarClock,
    cellClassName: 'whitespace-nowrap text-xs',
    render: (p) => formatearFecha(p.fechaSorteo),
  },
  {
    key: 'estado',
    label: 'Entrega',
    icon: CheckCircle2,
    render: (p) =>
      p.reclamado ? <Badge color="emerald">Entregado</Badge> : <Badge color="amber">Pendiente</Badge>,
  },
];

export function AdminEntregasPage() {
  const [vista, setVista] = useState('tablero');
  const [premio, setPremio] = useState(null);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['gestion', 'entregas'],
    queryFn: getEntregasApi,
  });
  const todos = useMemo(() => data?.items ?? [], [data]);
  const { visibles, barra } = useFiltros(todos, { campos, filtros: FILTROS, ordenes: ORDENES });

  if (isPending) return <FullPageSpinner message="Buscando los premios sorteados…" />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const pendientes = todos.filter((p) => !p.reclamado);
  const entregados = todos.length - pendientes.length;
  const columnas = [
    ...COLUMNAS,
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (p) =>
        p.reclamado ? (
          <span
            className="mx-auto block max-w-52 truncate text-xs text-tinta/70"
            title={p.datosEntrega ?? undefined}
          >
            {p.datosEntrega || 'Sin datos anotados'}
          </span>
        ) : (
          <RowActions>
            <RowActionButton
              icon={PackageCheck}
              label="Registrar entrega"
              tone="primary"
              onClick={() => setPremio(p)}
            />
          </RowActions>
        ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={PackageCheck}
        sobre="Campañas"
        title="Entrega"
        resalte="de premios"
        subtitle="A quién le toca cada premio y qué falta entregar."
        actions={
          <Button to="/sorteos" variant="amber" size="sm">
            <Trophy /> Resultados públicos
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          {
            label: 'Por entregar',
            value: pendientes.length,
            icon: Hourglass,
            accent: 'ambar',
            trendText: pendientes.length ? 'Coordina con quien ganó' : 'Todo al día',
          },
          {
            label: 'Entregados',
            value: entregados,
            parte: todos.length ? entregados / todos.length : 0,
            accent: 'verde',
            trendText: `de ${todos.length} sorteados`,
          },
          {
            label: 'Valor por entregar',
            value: formatearBs(sumarMontosBs(pendientes.map((p) => p.valor))),
            icon: Wallet,
            accent: 'petroleo',
            trendText: 'Según el valor cargado',
          },
          {
            label: 'Rifas sorteadas',
            value: new Set(todos.map((p) => p.rifa.rifaId)).size,
            icon: Trophy,
            accent: 'verde',
            trendText: 'Con premios asignados',
          },
        ]}
      />
      {todos.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="Todavía no hay premios sorteados"
          description="Aparecen aquí en cuanto se realiza el sorteo de una rifa."
        />
      ) : (
        <PanelFilterBar
          {...barra}
          searchPlaceholder="Premio, rifa, persona o número"
          rightActions={<CambioVista vistas={VISTAS} activa={vista} onChange={setVista} />}
        />
      )}
      {todos.length > 0 && vista === 'tablero' && (
        <TableroEntregas premios={visibles} onEntregar={setPremio} />
      )}
      {todos.length > 0 && vista === 'tabla' && (
        <DataTable
          title="Premios sorteados"
          subtitle="Los datos de la entrega no se publican"
          icon={PackageCheck}
          columns={columnas}
          data={visibles}
          rowKey="premioId"
          clientPageSize={10}
          itemLabel={visibles.length === 1 ? 'premio' : 'premios'}
          emptyTitle="No hay premios con estos filtros"
          emptyDescription="Cambia los filtros o quita la búsqueda."
        />
      )}
      {premio && (
        <EntregaModal
          rifaId={premio.rifa.rifaId}
          premio={premio}
          onClose={() => setPremio(null)}
        />
      )}
    </>
  );
}
