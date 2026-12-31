import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, Eye, ExternalLink, FilePlus2, Gift, LayoutGrid, Settings2, SlidersHorizontal, Table2, Ticket, Trophy, UserRound, Wallet } from 'lucide-react';
import { TarjetaRifa } from '../../components/admin/TarjetaRifa.jsx';
import { AvanceVenta } from '../../components/organizador/AvanceVenta.jsx';
import { CambioVista } from '../../components/panel/CambioVista.jsx';
import { TURNOS } from '../../components/panel/colores.js';
import { PanelFilterBar, PanelHero, PanelKpiGrid, RowActionButton, RowActions } from '../../components/panel/PanelKit.jsx';
import { Badge, textoEstado } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx';
import { CardGridSkeleton } from '../../components/ui/Skeleton.jsx';
import { getRifasGestionApi } from '../../features/panel/panelApi.js';
import { useFiltros } from '../../hooks/useFiltros.js';
import { formatearBs, formatearEntero, formatearFechaCorta, formatearMonto, sumarMontosBs, tiempoRestante, parteDe } from '../../utils/format.js';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { FichaRifa } from '../../components/organizador/FichaRifa.jsx';

const VISTAS = [
  { id: 'tabla', texto: 'Tabla', icon: Table2 },
  { id: 'tarjetas', texto: 'Tarjetas', icon: LayoutGrid },
];
const ESTADOS = [
  { value: '', label: 'Todos' },
  { value: 'ACTIVA', label: 'Activas' },
  { value: 'EXTENDIDA', label: 'Extendidas' },
  { value: 'FINALIZADA', label: 'Finalizadas' },
];
const parteVendida = (r) => r.conteos.VENDIDO / r.cantidadTickets;
const abierta = ({ estado }) => estado !== 'FINALIZADA';
const ORDENES = [
  { value: 'recientes', label: 'Más recientes' },
  {
    value: 'cierre',
    label: 'Cierre más cercano',
    comparar: (a, b) => abierta(b) - abierta(a) || new Date(a.fechaFin) - new Date(b.fechaFin),
  },
  { value: 'avance', label: 'Mayor avance', comparar: (a, b) => parteVendida(b) - parteVendida(a) },
  { value: 'recaudado', label: 'Más recaudado', comparar: (a, b) => b.recaudado - a.recaudado },
];
const campos = (r) => [r.nombre, r.causa?.nombre, r.organizador.alias, r.organizador.nombre];

const COLUMNAS = [
  {
    key: 'nombre',
    label: 'Rifa',
    icon: Gift,
    render: (r) => <Identidad icono={Gift} titulo={r.nombre} apoyo={r.causa?.nombre ?? 'Sin causa asignada'} />,
  },
  {
    key: 'organizador',
    label: 'Organiza',
    ancha: true,
    icon: UserRound,
    render: (r) => (
      <>
        <p className="font-bold">{r.organizador.nombre}</p>
        <p className="text-xs text-tinta/65">@{r.organizador.alias}</p>
      </>
    ),
  },
  {
    key: 'venta',
    label: 'Venta',
    icon: Ticket,
    render: (r) => (
      <AvanceVenta conteos={r.conteos} total={r.cantidadTickets} className="mx-auto w-32" />
    ),
  },
  {
    key: 'recaudado',
    label: 'Recaudado',
    icon: Wallet,
    cellClassName: 'whitespace-nowrap tabular-nums',
    render: (r) => (
      <>
        <strong className="text-verde-oscuro">{formatearBs(r.recaudado)}</strong>
        {Number(r.porVerificar) > 0 && (
          <span className="block text-xs text-tinta/65">
            {formatearBs(r.porVerificar)} por verificar
          </span>
        )}
      </>
    ),
  },
  {
    key: 'cierre',
    label: 'Cierre',
    icon: CalendarClock,
    render: (r) => (
      <p className="text-xs whitespace-nowrap">
        {formatearFechaCorta(r.fechaFin)}
        {abierta(r) && (
          <span className="block font-bold text-(--acento-texto)">{tiempoRestante(r.fechaFin)}</span>
        )}
      </p>
    ),
  },
  { key: 'estado', label: 'Estado', icon: CheckCircle2, render: (r) => <Badge estado={r.estado} /> },
];

const CSV = [
  ['Rifa', (r) => r.nombre],
  ['Causa', (r) => r.causa?.nombre],
  ['Organiza', (r) => r.organizador.nombre],
  ['Estado', (r) => textoEstado(r.estado)],
  ['Precio (Bs)', (r) => formatearMonto(r.precioTicket)],
  ['Vendidos', (r) => r.conteos.VENDIDO],
  ['Emitidos', (r) => r.cantidadTickets],
  ['Recaudado (Bs)', (r) => formatearMonto(r.recaudado)],
  ['Cierre', (r) => formatearFechaCorta(r.fechaFin)],
];

/** Opciones únicas de un filtro, por orden alfabético. `leer` devuelve `[valor, texto]`. */
function opciones(filas, leer, todas) {
  const unicas = [...new Map(filas.map(leer).filter(Boolean))];
  return [
    { value: '', label: todas },
    ...unicas
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'es')),
  ];
}

export function AdminRifasPage() {
  const navigate = useNavigate();
  const [vista, setVista] = useState('tabla');
  const [ficha, setFicha] = useState(null);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['gestion', 'rifas'],
    queryFn: getRifasGestionApi,
  });
  const todas = useMemo(() => data?.items ?? [], [data]);
  const filtros = useMemo(
    () => [
      { label: 'Estado', options: ESTADOS, cumple: (r, v) => r.estado === v },
      {
        label: 'Causa',
        options: opciones(todas, ({ causa }) => causa && [causa.causaId, causa.nombre], 'Todas'),
        cumple: (r, v) => r.causa?.causaId === v,
      },
      {
        label: 'Organiza',
        options: opciones(todas, ({ organizador: o }) => [o.usuarioId, o.nombre], 'Todos'),
        cumple: (r, v) => r.organizador.usuarioId === v,
      },
    ],
    [todas]
  );
  const { visibles, barra } = useFiltros(todas, { campos, filtros, ordenes: ORDENES });

  if (isError) return <ErrorState onRetry={refetch} />;

  const abiertas = todas.filter(abierta);
  const vendidos = todas.reduce((n, r) => n + r.conteos.VENDIDO, 0);
  const emitidos = todas.reduce((n, r) => n + r.cantidadTickets, 0);
  const recaudado = Number(sumarMontosBs(todas.map((r) => r.recaudado)));
  const porVerificar = Number(sumarMontosBs(todas.map((r) => r.porVerificar)));
  const porSortear = abiertas.filter((r) => new Date(r.fechaFin) <= new Date()).length;
  const columnas = [
    ...COLUMNAS,
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (r) => (
        <RowActions>
          <RowActionButton
            icon={Eye}
            title={`Ver ${r.nombre}`}
            tone="view"
            onClick={() => setFicha(r)}
          />
          <RowActionButton
            icon={Settings2}
            title={`Gestionar ${r.nombre}`}
            tone="primary"
            onClick={() => navigate(`/organizador/rifas/${r.rifaId}`)}
          />
          <RowActionButton
            icon={abierta(r) ? ExternalLink : Trophy}
            title={abierta(r) ? 'Ver en la web' : 'Ver el resultado'}
            tone="edit"
            onClick={() => navigate(`/rifas/${r.rifaId}${abierta(r) ? '' : '/resultado'}`)}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={Gift}
        title="Todas"
        resalte="las rifas"
        subtitle="Las campañas de cada organizador, con su venta y lo que recaudaron."
        actions={
          <Button to="/solicitudes/nueva" variant="amber">
            <FilePlus2 /> Nueva rifa
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Abiertas', value: abiertas.length, icon: Gift, trendText: `de ${todas.length} en total`, texto: 'Venden o esperan sorteo', parte: parteDe(abiertas.length, todas.length) },
          { label: 'Números vendidos', value: vendidos, icon: Ticket, trendText: `de ${formatearEntero(emitidos)}`, texto: 'Con pago confirmado', parte: parteDe(vendidos, emitidos) },
          { label: 'Recaudado', value: formatearBs(recaudado), icon: Wallet, trendText: 'Pagos confirmados', texto: `${formatearBs(porVerificar)} por verificar`, parte: parteDe(recaudado, recaudado + porVerificar) },
          { label: 'Por sortear', value: porSortear, icon: Trophy, accent: porSortear ? 'rosa' : 'verde', trendText: porSortear ? 'Llegaron a su cierre' : 'Nada pendiente', texto: 'Parte de las abiertas', parte: parteDe(porSortear, abiertas.length) },
        ]}
      />
      <PanelFilterBar
        {...barra}
        csv={{ nombre: 'rifas', columnas: CSV.map(([label, csv]) => ({ label, csv })), filas: visibles }}
        searchPlaceholder="Rifa, causa u organizador"
        rightActions={<CambioVista vistas={VISTAS} activa={vista} onChange={setVista} />}
      />
      {vista === 'tabla' && (
        <DataTable
          title="Rifas de la plataforma"
          subtitle="En la barra, verde es vendido y ámbar es reservado"
          icon={Gift}
          columns={columnas}
          data={visibles}
          loading={isPending}
          rowKey="rifaId"
          clientPageSize={10}
          itemLabel={visibles.length === 1 ? 'rifa' : 'rifas'}
          emptyTitle="No hay rifas con estos filtros"
          emptyDescription="Cambia los filtros o quita la búsqueda."
        />
      )}
      {vista === 'tarjetas' && isPending && <CardGridSkeleton count={8} />}
      {vista === 'tarjetas' && !isPending && visibles.length === 0 && (
        <EmptyState
          icon={Gift}
          title="No hay rifas con estos filtros"
          description="Cambia los filtros o quita la búsqueda."
        />
      )}
      {vista === 'tarjetas' && visibles.length > 0 && (
        <div className="escalonado grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibles.map((rifa, i) => (
            <TarjetaRifa key={rifa.rifaId} rifa={rifa} color={TURNOS[i % 3]} />
          ))}
        </div>
      )}
      {ficha && <FichaRifa rifa={ficha} onClose={() => setFicha(null)} />}
    </>
  );
}
