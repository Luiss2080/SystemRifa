import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Banknote,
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
import { Badge, textoEstado } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { DataTable } from '../components/ui/DataTable.jsx';
import { ErrorState } from '../components/ui/Feedback.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { METODOS_PAGO, metodoPago } from '../datos/pagos.js';
import { getMisPagos } from '../features/rifas/publicApi.js';
import { todasLasPaginas } from '../features/rifas/todasLasPaginas.js';
import { formatearBs, formatearFechaCorta, formatearMonto, parteDe, sumarMontosBs } from '../utils/format.js';
import { Identidad } from '../components/ui/Identidad.jsx';
import { useFiltros } from '../hooks/useFiltros.js';

const FILTROS = [
  {
    label: 'Estado',
    options: [
      { value: '', label: 'Todos' },
      { value: 'PENDIENTE', label: 'Pendientes' },
      { value: 'CONFIRMADO', label: 'Confirmados' },
      { value: 'RECHAZADO', label: 'Rechazados' },
    ],
    cumple: (p, v) => p.estado === v,
  },
  {
    label: 'Método',
    options: [
      { value: '', label: 'Todos' },
      ...METODOS_PAGO.map(({ id, nombre }) => ({ value: id, label: nombre })),
    ],
    cumple: (p, v) => p.metodo === v,
  },
];
const ORDENES = [
  { value: 'recientes', label: 'Más recientes' },
  { value: 'mayor', label: 'Mayor monto', comparar: (a, b) => b.monto - a.monto },
  { value: 'menor', label: 'Menor monto', comparar: (a, b) => a.monto - b.monto },
];
const campos = (p) => [p.rifa?.nombre, p.referencia, String(p.pagoId)];
const SIN_PAGOS = [];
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
  const [detalle, setDetalle] = useState(null);
  const { data = SIN_PAGOS, isPending, isError, refetch } = useQuery({
    queryKey: ['mis-pagos'],
    queryFn: () => todasLasPaginas(getMisPagos),
  });

  const { visibles, barra } = useFiltros(data, { campos, filtros: FILTROS, ordenes: ORDENES });

  if (isError) return <ErrorState onRetry={refetch} />;

  const de = (estado) => data.filter((p) => p.estado === estado);
  const [confirmados, pendientes, rechazados] = ['CONFIRMADO', 'PENDIENTE', 'RECHAZADO'].map(de);
  const suma = (pagos) => Number(sumarMontosBs(pagos.map((p) => p.monto)));
  const enviado = suma(data);

  async function copiar(referencia) {
    try {
      await navigator.clipboard.writeText(referencia);
      toast.success('Referencia copiada', referencia);
    } catch {
      toast.info('Tu referencia', referencia);
    }
  }

  const columnas = [
    {
      key: 'pagoId',
      label: 'Pago',
      icon: Hash,
      csv: (p) => p.pagoId,
      render: (p) => <Identidad icono={CreditCard} titulo={`Pago ${p.pagoId}`} apoyo={formatearFechaCorta(p.fecha)} ancho="sm" />,
    },
    {
      key: 'rifa',
      label: 'Rifa y números',
      icon: Ticket,
      csv: (p) => `${p.rifa?.nombre}: ${(p.tickets ?? []).map((t) => t.numeroTicket).join(', ')}`,
      render: (p) => (
        <Doble arriba={p.rifa?.nombre} abajo={resumirNumeros(p.tickets) || 'Sin números'} />
      ),
    },
    {
      key: 'monto',
      label: 'Monto',
      icon: Banknote,
      csv: (p) => formatearMonto(p.monto),
      cellClassName: 'font-extrabold whitespace-nowrap',
      render: (p) => formatearBs(p.monto),
    },
    {
      key: 'metodo',
      label: 'Método y referencia',
      icon: FileText,
      csv: (p) => `${metodoPago(p.metodo).nombre} ${p.referencia ?? ''}`.trim(),
      render: (p) => (
        <Doble arriba={metodoPago(p.metodo).nombre} abajo={p.referencia || 'Sin referencia'} />
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      icon: ShieldCheck,
      csv: (p) => textoEstado(p.estado),
      render: (p) => <Badge estado={p.estado} />,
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
        title="Tus pagos"
        resalte="enviados"
        subtitle="Mira en qué estado está cada comprobante."
        actions={
          <Button to="/mis-tickets" variant="amber">
            <Ticket /> Mis tickets
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Aporte confirmado', value: formatearBs(suma(confirmados)), icon: Wallet, trendText: `de ${formatearBs(enviado)}`, texto: 'A causas solidarias', parte: parteDe(suma(confirmados), enviado) },
          { label: 'En verificación', value: formatearBs(suma(pendientes)), icon: Clock, trendText: `Pagos: ${pendientes.length}`, texto: 'Parte de lo que enviaste', parte: parteDe(suma(pendientes), enviado) },
          { label: 'Confirmados', value: confirmados.length, icon: CheckCircle2, trendText: `de ${data.length} enviados`, texto: 'Pagos verificados', parte: parteDe(confirmados.length, data.length) },
          { label: 'Rechazados', value: rechazados.length, icon: XCircle, accent: 'rosa', trendText: `de ${data.length} enviados`, texto: 'El motivo está en tus avisos', parte: parteDe(rechazados.length, data.length) },
        ]}
      />
      <PanelFilterBar
        {...barra}
        csv={{ nombre: 'mis-pagos', columnas, filas: visibles }}
        searchPlaceholder="Rifa, referencia o número de pago"
      />
      <DataTable
        title="Comprobantes enviados"
        subtitle="Administración verifica cada uno"
        icon={CreditCard}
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
