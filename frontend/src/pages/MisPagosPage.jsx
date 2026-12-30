import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Eye,
  FileText,
  Hash,
  Settings2,
  ShieldCheck,
  Ticket,
  Wallet,
  XCircle,
} from 'lucide-react';
import { ModalDetallePago } from '../components/cuenta/ModalDetallePago.jsx';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../components/panel/PanelKit.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { ErrorState } from '../components/ui/Feedback.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { METODOS_PAGO, metodoPago } from '../datos/pagos.js';
import { getMisPagos } from '../features/rifas/publicApi.js';
import { todasLasPaginas } from '../features/rifas/todasLasPaginas.js';
import { formatearBs, formatearFecha, sinTildes, sumarMontosBs } from '../utils/format.js';

const VACIOS = { texto: '', estado: '', metodo: '', orden: 'recientes' };
const NUMEROS_VISIBLES = 4;

function resumirNumeros(tickets = []) {
  const numeros = tickets.map((t) => t.numeroTicket);
  const resto = numeros.length - NUMEROS_VISIBLES;
  return numeros.slice(0, NUMEROS_VISIBLES).join(', ') + (resto > 0 ? ` y ${resto} más` : '');
}

/** Celda con un dato principal y otro de apoyo debajo. */
function Doble({ arriba, abajo }) {
  return (
    <>
      <span className="block font-bold">{arriba}</span>
      <span className="text-xs text-tinta/70 tabular-nums">{abajo}</span>
    </>
  );
}

export function MisPagosPage() {
  const toast = useToast();
  const [filtros, setFiltros] = useState(VACIOS);
  const [detalle, setDetalle] = useState(null);
  const { data = [], isPending, isError, refetch } = useQuery({
    queryKey: ['mis-pagos'],
    queryFn: () => todasLasPaginas(getMisPagos),
  });

  if (isError) return <ErrorState onRetry={refetch} />;

  const cambiar = (campo) => (valor) => setFiltros((f) => ({ ...f, [campo]: valor }));
  const de = (estado) => data.filter((p) => p.estado === estado);
  const suma = (pagos) => formatearBs(sumarMontosBs(pagos.map((p) => p.monto)));

  const texto = sinTildes(filtros.texto);
  const visibles = data.filter(
    (p) =>
      (!filtros.estado || p.estado === filtros.estado) &&
      (!filtros.metodo || p.metodo === filtros.metodo) &&
      sinTildes(`${p.rifa?.nombre} ${p.referencia ?? ''} ${p.pagoId}`).includes(texto)
  );
  if (filtros.orden === 'mayor') visibles.sort((a, b) => b.monto - a.monto);
  if (filtros.orden === 'menor') visibles.sort((a, b) => a.monto - b.monto);

  async function copiar(referencia) {
    try {
      await navigator.clipboard.writeText(referencia);
      toast.success('Referencia copiada', referencia);
    } catch {
      toast.info('Tu referencia', referencia);
    }
  }

  const columnas = [
    { key: 'pagoId', label: 'Pago', icon: Hash, cellClassName: 'font-extrabold tabular-nums' },
    {
      key: 'rifa',
      label: 'Rifa y números',
      icon: Ticket,
      render: (p) => (
        <Doble arriba={p.rifa?.nombre} abajo={resumirNumeros(p.tickets) || 'Sin números'} />
      ),
    },
    {
      key: 'monto',
      label: 'Monto',
      icon: Banknote,
      cellClassName: 'font-extrabold whitespace-nowrap',
      render: (p) => formatearBs(p.monto),
    },
    {
      key: 'metodo',
      label: 'Método y referencia',
      icon: FileText,
      render: (p) => (
        <Doble arriba={metodoPago(p.metodo).nombre} abajo={p.referencia || 'Sin referencia'} />
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      icon: ShieldCheck,
      render: (p) => <Badge estado={p.estado} />,
    },
    {
      key: 'fecha',
      label: 'Fecha',
      icon: CalendarClock,
      cellClassName: 'whitespace-nowrap',
      render: (p) => formatearFecha(p.fecha),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (p) => (
        <RowActions>
          <RowActionButton icon={Eye} title="Ver detalle" tone="view" onClick={() => setDetalle(p)} />
          <RowActionButton
            icon={Copy}
            title="Copiar referencia"
            tone="edit"
            disabled={!p.referencia}
            onClick={() => copiar(p.referencia)}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={CreditCard}
        sobre="Participar"
        title="Tus pagos"
        resalte="enviados"
        subtitle="Mira en qué estado está cada comprobante."
      />
      <PanelKpiGrid
        items={[
          { label: 'Aporte confirmado', value: suma(de('CONFIRMADO')), icon: Wallet, trendText: 'A causas solidarias' },
          { label: 'En verificación', value: suma(de('PENDIENTE')), icon: Clock, trendText: `Pagos: ${de('PENDIENTE').length}` },
          { label: 'Confirmados', value: de('CONFIRMADO').length, icon: CheckCircle2, trendText: `De ${data.length} enviados` },
          { label: 'Rechazados', value: de('RECHAZADO').length, icon: XCircle, accent: 'rosa', trendText: 'Motivo en tus avisos' },
        ]}
      />
      <PanelFilterBar
        searchValue={filtros.texto}
        onSearchChange={cambiar('texto')}
        searchPlaceholder="Rifa, referencia o número de pago"
        hasActiveFilters={filtros !== VACIOS}
        onResetFilters={() => setFiltros(VACIOS)}
        selects={[
          {
            label: 'Estado',
            value: filtros.estado,
            onChange: cambiar('estado'),
            options: [
              { value: '', label: 'Todos' },
              { value: 'PENDIENTE', label: 'Pendientes' },
              { value: 'CONFIRMADO', label: 'Confirmados' },
              { value: 'RECHAZADO', label: 'Rechazados' },
            ],
          },
          {
            label: 'Método',
            value: filtros.metodo,
            onChange: cambiar('metodo'),
            options: [
              { value: '', label: 'Todos' },
              ...METODOS_PAGO.map(({ id, nombre }) => ({ value: id, label: nombre })),
            ],
          },
          {
            label: 'Ordenar por',
            value: filtros.orden,
            onChange: cambiar('orden'),
            options: [
              { value: 'recientes', label: 'Más recientes' },
              { value: 'mayor', label: 'Mayor monto' },
              { value: 'menor', label: 'Menor monto' },
            ],
          },
        ]}
      />
      <DataTable
        key={JSON.stringify(filtros)}
        title="Comprobantes enviados"
        subtitle="Administración verifica cada uno"
        icon={CreditCard}
        actions={
          <Button to="/mis-tickets" size="sm" variant="secondary">
            <Ticket /> Mis tickets
          </Button>
        }
        columns={columnas}
        data={visibles}
        loading={isPending}
        rowKey="pagoId"
        clientPageSize={10}
        itemLabel="pagos"
        emptyTitle={data.length ? 'Ningún pago coincide' : 'Todavía no enviaste pagos'}
        emptyDescription={
          data.length
            ? 'Cambia los filtros para ver el resto.'
            : 'Reserva tus números y registra el comprobante.'
        }
      />
      <ModalDetallePago pago={detalle} onClose={() => setDetalle(null)} />
    </>
  );
}
