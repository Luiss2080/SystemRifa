import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, Columns3, Eye, Gift, Hourglass, PackageCheck, SlidersHorizontal, Table2, Trophy, UserRound, Wallet } from 'lucide-react';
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
import { formatearBs, formatearFecha, formatearMonto, parteDe, sumarMontosBs } from '../../utils/format.js';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { dibujoPremio } from '../../datos/premios.js';
import { FichaEntrega } from '../../components/admin/FichaEntrega.jsx';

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
    csv: (p) => `${p.nombre} (${p.rifa.nombre})`,
    render: (p) => <Identidad icono={dibujoPremio(p.nombre)} titulo={p.nombre} apoyo={p.rifa.nombre} />,
  },
  {
    key: 'numero',
    label: 'Número',
    icon: Trophy,
    csv: (p) => p.numeroTicketGanador,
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
    csv: (p) => p.ganador?.nombre,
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
    csv: (p) => (p.valor ? formatearMonto(p.valor) : 'Sin valor'),
    cellClassName: 'whitespace-nowrap tabular-nums',
    render: (p) => (p.valor ? formatearBs(p.valor) : 'Sin valor'),
  },
  {
    key: 'sorteo',
    label: 'Sorteo',
    icon: CalendarClock,
    csv: (p) => formatearFecha(p.fechaSorteo),
    cellClassName: 'whitespace-nowrap text-xs',
    render: (p) => formatearFecha(p.fechaSorteo),
  },
  {
    key: 'estado',
    label: 'Entrega',
    icon: CheckCircle2,
    csv: (p) => (p.reclamado ? 'Entregado' : 'Pendiente'),
    render: (p) =>
      p.reclamado ? <Badge color="emerald">Entregado</Badge> : <Badge color="amber">Pendiente</Badge>,
  },
];

export function AdminEntregasPage() {
  const [vista, setVista] = useState('tablero');
  const [premio, setPremio] = useState(null);
  const [viendo, setViendo] = useState(null);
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
  const porEntregar = Number(sumarMontosBs(pendientes.map((p) => p.valor)));
  const valorTotal = Number(sumarMontosBs(todos.map((p) => p.valor)));
  const rifasDe = (lista) => new Set(lista.map((p) => p.rifa.rifaId)).size;
  const cerradas = rifasDe(todos) - rifasDe(pendientes);
  const columnas = [
    ...COLUMNAS,
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (p) => (
        <RowActions>
          <RowActionButton icon={Eye} title={`Ver ${p.nombre}`} tone="view" onClick={() => setViendo(p)} />
          <RowActionButton
            icon={PackageCheck}
            title={p.reclamado ? 'Ya se entregó' : 'Registrar entrega'}
            tone="primary"
            disabled={p.reclamado}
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
          { label: 'Por entregar', value: pendientes.length, icon: Hourglass, accent: pendientes.length ? 'ambar' : 'verde', trendText: `de ${todos.length} sorteados`, texto: pendientes.length ? 'Coordina con quien ganó' : 'Todo al día', parte: parteDe(pendientes.length, todos.length) },
          { label: 'Entregados', value: entregados, icon: PackageCheck, accent: 'verde', trendText: `de ${todos.length} sorteados`, texto: 'Con entrega registrada', parte: parteDe(entregados, todos.length) },
          { label: 'Valor por entregar', value: formatearBs(porEntregar), icon: Wallet, accent: 'petroleo', trendText: `de ${formatearBs(valorTotal)}`, texto: 'Según el valor cargado', parte: parteDe(porEntregar, valorTotal) },
          { label: 'Rifas completas', value: cerradas, icon: Trophy, accent: 'verde', trendText: `de ${rifasDe(todos)} sorteadas`, texto: 'Con todo entregado', parte: parteDe(cerradas, rifasDe(todos)) },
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
          csv={{ nombre: 'entregas', columnas: COLUMNAS, filas: visibles }}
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
      {viendo && (
        <FichaEntrega
          premio={viendo}
          onClose={() => setViendo(null)}
          onEntregar={() => {
            setPremio(viendo);
            setViendo(null);
          }}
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
