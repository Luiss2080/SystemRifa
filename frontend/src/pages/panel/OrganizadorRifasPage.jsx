import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Banknote, CalendarClock, CheckCircle2, ExternalLink, Eye, FilePlus2, Gift, Settings2, SlidersHorizontal, Ticket, Trophy } from 'lucide-react';
import { AvanceVenta } from '../../components/organizador/AvanceVenta.jsx';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { Badge, textoEstado } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx';
import { getMisRifasApi } from '../../features/panel/panelApi.js';
import { useListado, useTotales } from '../../hooks/useListado.js';
import { formatearBs, formatearEntero, formatearFechaCorta, formatearMonto, parteDe, tiempoRestante } from '../../utils/format.js';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { FichaRifa } from '../../components/organizador/FichaRifa.jsx';

const ESTADOS = [
  { value: '', label: 'Todas' },
  { value: 'ACTIVA', label: 'Activas' },
  { value: 'EXTENDIDA', label: 'Extendidas' },
  { value: 'FINALIZADA', label: 'Finalizadas' },
];
const ORDENES = [
  { value: 'recientes', label: 'Más recientes' },
  {
    value: 'cierre',
    label: 'Cierre más cercano',
    comparar: (a, b) => new Date(a.fechaFin) - new Date(b.fechaFin),
  },
  {
    value: 'ventas',
    label: 'Más vendidas',
    comparar: (a, b) => b.conteos.VENDIDO - a.conteos.VENDIDO,
  },
  { value: 'precio', label: 'Mayor precio', comparar: (a, b) => b.precioTicket - a.precioTicket },
];
const campos = (r) => [r.nombre, r.causa?.nombre];
const abierta = ({ estado }) => estado !== 'FINALIZADA';

const COLUMNAS = [
  {
    key: 'nombre',
    label: 'Rifa',
    icon: Gift,
    csv: (r) => r.nombre,
    render: (r) => <Identidad icono={Gift} titulo={r.nombre} apoyo={r.causa?.nombre ?? 'Sin causa asignada'} />,
  },
  {
    key: 'precio',
    label: 'Precio',
    icon: Banknote,
    csv: (r) => formatearMonto(r.precioTicket),
    render: (r) => (
      <strong className="whitespace-nowrap tabular-nums">{formatearBs(r.precioTicket)}</strong>
    ),
  },
  {
    key: 'venta',
    label: 'Venta',
    icon: Ticket,
    csv: (r) => `${r.conteos.VENDIDO} de ${r.cantidadTickets}`,
    render: (r) => (
      <AvanceVenta conteos={r.conteos} total={r.cantidadTickets} className="mx-auto w-36" />
    ),
  },
  {
    key: 'premios',
    label: 'Premios',
    icon: Trophy,
    csv: (r) => r.premiosActivosCount,
    render: (r) =>
      r.premiosActivosCount > 0 ? (
        <strong className="tabular-nums">{r.premiosActivosCount}</strong>
      ) : (
        <Badge color="amber">
          <AlertTriangle className="size-3" /> Faltan
        </Badge>
      ),
  },
  {
    key: 'cierre',
    label: 'Cierre',
    icon: CalendarClock,
    csv: (r) => formatearFechaCorta(r.fechaFin),
    render: (r) => (
      <p className="text-xs whitespace-nowrap">
        {formatearFechaCorta(r.fechaFin)}
        {abierta(r) && (
          <span className="block font-bold text-(--acento-texto)">{tiempoRestante(r.fechaFin)}</span>
        )}
      </p>
    ),
  },
  {
    key: 'estado',
    label: 'Estado',
    icon: CheckCircle2,
    csv: (r) => textoEstado(r.estado),
    render: (r) => <Badge estado={r.estado} />,
  },
];

export function OrganizadorRifasPage() {
  const navigate = useNavigate();
  const [ficha, setFicha] = useState(null);
  const { consulta, filas, total, filtros, paginacion, exportar } = useListado({
    clave: 'mis-rifas',
    consultar: getMisRifasApi,
    campos,
    estados: ESTADOS,
    ordenes: ORDENES,
  });
  const { data: resumen } = useQuery({
    queryKey: ['mis-rifas', 'resumen'],
    queryFn: () => getMisRifasApi({ page: 1, limit: 50 }),
  });
  const todas = resumen?.items ?? [];
  const vendidos = todas.reduce((n, r) => n + r.conteos.VENDIDO, 0);
  const emitidos = todas.reduce((n, r) => n + r.cantidadTickets, 0);
  const sinPremios = todas.filter((r) => abierta(r) && r.premiosActivosCount === 0).length;
  const totales = useTotales('mis-rifas', getMisRifasApi, ['ACTIVA', 'EXTENDIDA', 'FINALIZADA']);
  const abiertas = todas.filter(abierta).length;
  const sinNada = consulta.isSuccess && total === 0 && !filtros.hasActiveFilters;

  const columnas = [
    ...COLUMNAS,
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (r) => (
        <RowActions>
          <RowActionButton icon={Eye} title={`Ver ${r.nombre}`} tone="view" onClick={() => setFicha(r)} />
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
        title="Mis"
        resalte="rifas"
        subtitle="Carga los premios, sigue la venta y realiza el sorteo de cada rifa aprobada."
        actions={
          <Button to="/solicitudes/nueva" variant="amber" size="sm">
            <FilePlus2 /> Nueva solicitud
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Abiertas', value: abiertas, icon: Gift, trendText: `de ${todas.length} rifas`, texto: 'En venta o por sortear', parte: parteDe(abiertas, todas.length) },
          { label: 'Números vendidos', value: vendidos, icon: Ticket, trendText: `de ${formatearEntero(emitidos)}`, texto: 'Con pago confirmado', parte: parteDe(vendidos, emitidos) },
          { label: 'Finalizadas', value: todas.length - abiertas, icon: Trophy, trendText: `de ${todas.length} rifas`, texto: 'Ya cerraron', parte: parteDe(todas.length - abiertas, todas.length) },
          { label: 'Sin premios', value: sinPremios, icon: AlertTriangle, accent: sinPremios ? 'rosa' : 'verde', trendText: `de ${abiertas} abiertas`, texto: sinPremios ? 'No se publican todavía' : 'Nada pendiente', parte: parteDe(sinPremios, abiertas) },
        ]}
      />
      {consulta.isError && <ErrorState onRetry={consulta.refetch} />}
      {sinNada && (
        <EmptyState
          icon={Gift}
          title="Todavía no tienes rifas"
          description="Aparecen aquí cuando administración aprueba tu solicitud."
          action={
            <Button to="/solicitudes/nueva">
              <FilePlus2 /> Proponer una rifa
            </Button>
          }
        />
      )}
      {!consulta.isError && !sinNada && (
        <>
          <PanelFilterBar
            {...filtros}
            conteos={totales}
            csv={exportar('mis-rifas', COLUMNAS)}
            searchPlaceholder="Buscar por rifa o causa"
          />
          <DataTable
            title="Rifas aprobadas"
            subtitle="En la barra, verde es vendido y ámbar es reservado"
            icon={Gift}
            columns={columnas}
            data={filas}
            loading={consulta.isPending}
            rowKey="rifaId"
            itemLabel={total === 1 ? 'rifa' : 'rifas'}
            emptyTitle="No hay rifas con estos filtros"
            emptyDescription="Cambia el estado o quita la búsqueda."
            {...paginacion}
          />
        </>
      )}
      {ficha && <FichaRifa rifa={ficha} onClose={() => setFicha(null)} />}
    </>
  );
}
