import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Clock, Download, Gift, HeartHandshake, History, Target, Ticket, TrendingUp, Users, Wallet } from 'lucide-react';
import { Avance } from '../../components/admin/Avance.jsx';
import { exportarCsv } from '../../components/admin/exportarCsv.js';
import { BarrasDinero, Dona } from '../../components/panel/Graficos.jsx';
import { PanelCard, PanelFilterBar, PanelHero, PanelKpiGrid } from '../../components/panel/PanelKit.jsx';
import { VentasPorDia } from '../../components/panel/VentasPorDia.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { getReporteCausasApi, getReporteResumenApi } from '../../features/panel/panelApi.js';
import { formatearBs, formatearMonto, sinTildes } from '../../utils/format.js';

const BARRAS = 7;
const INICIAL = { texto: '', meta: 'todas', orden: 'recaudado' };

const POR_META = {
  todas: () => true,
  cumplida: (c) => c.porcentajeAvance >= 100,
  camino: (c) => c.porcentajeAvance !== null && c.porcentajeAvance < 100,
  sin: (c) => c.porcentajeAvance === null,
};
const ORDENES = {
  recaudado: (a, b) => Number(b.recaudadoConfirmado) - Number(a.recaudadoConfirmado),
  avance: (a, b) => (b.porcentajeAvance ?? -1) - (a.porcentajeAvance ?? -1),
  rifas: (a, b) => b.rifasCount - a.rifasCount,
  nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
};

const COLUMNAS = [
  { key: 'nombre', label: 'Causa', icon: HeartHandshake, cellClassName: 'whitespace-nowrap', render: (c) => <strong>{c.nombre}</strong> },
  { key: 'rifas', label: 'Rifas', icon: Gift, render: (c) => <strong>{c.rifasCount}</strong> },
  {
    key: 'meta',
    label: 'Meta',
    icon: Target,
    cellClassName: 'whitespace-nowrap tabular-nums',
    render: (c) => (c.meta ? formatearBs(c.meta) : '—'),
  },
  {
    key: 'recaudado',
    label: 'Recaudado',
    icon: Wallet,
    cellClassName: 'whitespace-nowrap tabular-nums',
    render: (c) => (
      <strong className="text-verde-oscuro">{formatearBs(c.recaudadoConfirmado)}</strong>
    ),
  },
  {
    key: 'avance',
    label: 'Avance',
    icon: TrendingUp,
    render: (c) => <Avance porcentaje={c.porcentajeAvance} />,
  },
];

const CSV = [
  ['Causa', (c) => c.nombre],
  ['Rifas', (c) => c.rifasCount],
  ['Meta (Bs)', (c) => (c.meta ? formatearMonto(c.meta) : 'Sin meta')],
  ['Recaudado (Bs)', (c) => formatearMonto(c.recaudadoConfirmado)],
  ['Avance (%)', (c) => c.porcentajeAvance],
];

export function AdminReportesPage() {
  const [filtros, setFiltros] = useState(INICIAL);
  const resumen = useQuery({ queryKey: ['reporte-resumen'], queryFn: getReporteResumenApi });
  const causas = useQuery({ queryKey: ['reporte-causas'], queryFn: getReporteCausasApi });
  const filtrar = (campo) => (valor) => setFiltros((f) => ({ ...f, [campo]: valor }));

  const visibles = useMemo(
    () =>
      (causas.data?.items ?? [])
        .filter((c) => sinTildes(c.nombre).includes(sinTildes(filtros.texto)))
        .filter(POR_META[filtros.meta])
        .sort(ORDENES[filtros.orden]),
    [causas.data, filtros]
  );

  if (resumen.isError || causas.isError) {
    return (
      <ErrorState
        onRetry={() => {
          resumen.refetch();
          causas.refetch();
        }}
      />
    );
  }

  const cifras = resumen.data;
  const rifas = cifras?.rifasPorEstado ?? {};
  const { activos = 0, totales = 0 } = cifras?.usuarios ?? {};
  const barras = visibles
    .map((c) => ({ nombre: c.nombre, valor: Number(c.recaudadoConfirmado) }))
    .filter(({ valor }) => valor > 0)
    .slice(0, BARRAS);

  return (
    <>
      <PanelHero
        icon={BarChart3}
        sobre="Operaciones"
        title="Reportes"
        resalte="de recaudación"
        subtitle="Cuánto se reunió, para quién y cuánto falta para cada meta."
        actions={
          <>
            <Button to="/admin/auditoria" variant="vidrio">
              <History /> Auditoría
            </Button>
            <Button
              variant="amber"
              disabled={visibles.length === 0}
              onClick={() => exportarCsv('recaudacion-por-causa', CSV, visibles)}
            >
              <Download /> Exportar CSV
            </Button>
          </>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Recaudado', value: formatearBs(cifras?.recaudacionTotalConfirmada), icon: Wallet, trendText: 'Pagos confirmados' },
          { label: 'Por verificar', value: formatearBs(cifras?.recaudacionTotalPendiente), icon: Clock, trendText: 'Pagos en espera' },
          { label: 'Números vendidos', value: cifras?.ticketsVendidos ?? 0, icon: Ticket, trendText: 'En todas las rifas' },
          { label: 'Cuentas activas', value: activos, icon: Users, trendText: `de ${totales} registradas` },
        ]}
      />
      <VentasPorDia />
      <PanelFilterBar
        searchValue={filtros.texto}
        onSearchChange={filtrar('texto')}
        searchPlaceholder="Buscar causa…"
        hasActiveFilters={filtros !== INICIAL}
        onResetFilters={() => setFiltros(INICIAL)}
        selects={[
          {
            label: 'Meta',
            value: filtros.meta,
            onChange: filtrar('meta'),
            options: [
              { value: 'todas', label: 'Todas' },
              { value: 'cumplida', label: 'Cumplida' },
              { value: 'camino', label: 'En camino' },
              { value: 'sin', label: 'Sin meta' },
            ],
          },
          {
            label: 'Orden',
            value: filtros.orden,
            onChange: filtrar('orden'),
            options: [
              { value: 'recaudado', label: 'Más recaudado' },
              { value: 'avance', label: 'Mayor avance' },
              { value: 'rifas', label: 'Más rifas' },
              { value: 'nombre', label: 'Nombre' },
            ],
          },
        ]}
      />
      <div className="grid gap-3 xl:grid-cols-[1.5fr_1fr]">
        <PanelCard
          icon={HeartHandshake}
          title="Recaudado por causa"
          subtitle="Según los filtros elegidos"
          accent="verde"
        >
          {barras.length > 0 ? (
            <BarrasDinero datos={barras} />
          ) : (
            <p className="m-auto py-8 text-sm text-tinta/70">
              {causas.isPending ? 'Cargando…' : 'Estas causas todavía no tienen pagos confirmados.'}
            </p>
          )}
        </PanelCard>
        <PanelCard icon={Gift} title="Rifas por estado" subtitle="Todas las campañas" accent="petroleo">
          <Dona
            unidad="rifas"
            datos={[
              { nombre: 'Activas', valor: rifas.ACTIVA ?? 0, color: 'verde' },
              { nombre: 'Extendidas', valor: rifas.EXTENDIDA ?? 0, color: 'ambar' },
              { nombre: 'Finalizadas', valor: rifas.FINALIZADA ?? 0, color: 'petroleo' },
            ]}
          />
        </PanelCard>
      </div>
      <DataTable
        title="Detalle por causa"
        subtitle="Lo mismo que se exporta en el CSV"
        icon={Target}
        columns={COLUMNAS}
        data={visibles}
        loading={causas.isPending}
        rowKey="causaId"
        clientPageSize={8}
        itemLabel="causas"
        emptyTitle="No hay causas"
        emptyDescription="Prueba con otra búsqueda u otros filtros."
      />
    </>
  );
}
