import { useState } from 'react';
import {
  Banknote,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  Gift,
  Hash,
  History,
  SlidersHorizontal,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { DetallePago } from '../../components/pagos/DetallePago.jsx';
import { nombreMetodo, nombrePersona } from '../../components/pagos/pagos.js';
import { ConfirmarPago, RechazarPago } from '../../components/pagos/ResolverPago.jsx';
import { Numeros } from '../../components/panel/Datos.jsx';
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
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getPagosAdminApi } from '../../features/panel/panelApi.js';
import { useListado, useTotales } from '../../hooks/useListado.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';

const ESTADOS = [
  { value: '', label: 'Todos los estados' },
  { value: 'PENDIENTE', label: 'Por verificar' },
  { value: 'CONFIRMADO', label: 'Confirmados' },
  { value: 'RECHAZADO', label: 'Rechazados' },
];
const CODIGOS = ESTADOS.slice(1).map(({ value }) => value);
const ORDENES = [
  { value: 'recientes', label: 'Más recientes' },
  { value: 'mayor', label: 'Mayor monto', comparar: (a, b) => b.monto - a.monto },
  { value: 'menor', label: 'Menor monto', comparar: (a, b) => a.monto - b.monto },
];
const campos = (p) => [
  p.pagoId,
  p.referencia,
  p.rifa?.nombre,
  p.usuario?.alias,
  nombrePersona(p.usuario),
];

export function AdminPagosPage() {
  const { esAdmin } = useAuth();
  const [ventana, setVentana] = useState(null);
  const { consulta, filas, total, filtros, paginacion } = useListado({
    clave: 'admin-pagos',
    consultar: getPagosAdminApi,
    campos,
    estados: ESTADOS,
    ordenes: ORDENES,
  });
  const { PENDIENTE, CONFIRMADO, RECHAZADO } = useTotales('admin-pagos', getPagosAdminApi, CODIGOS);
  const todos = PENDIENTE + CONFIRMADO + RECHAZADO;
  const abrir = (tipo, pago) => setVentana({ tipo, pago });
  const cerrar = () => setVentana(null);

  const columnas = [
    {
      key: 'participante',
      label: 'Participante',
      icon: User,
      render: (p) => (
        <>
          <p className="font-extrabold">{nombrePersona(p.usuario)}</p>
          <p className="text-xs text-tinta/65">@{p.usuario?.alias}</p>
        </>
      ),
    },
    {
      key: 'rifa',
      label: 'Rifa y números',
      icon: Gift,
      render: (p) => (
        <>
          <p className="font-semibold">{p.rifa?.nombre}</p>
          <Numeros tickets={p.tickets} maximo={5} className="mt-1 justify-center" />
        </>
      ),
    },
    {
      key: 'monto',
      label: 'Monto',
      icon: Banknote,
      render: (p) => (
        <strong className="text-base whitespace-nowrap tabular-nums">{formatearBs(p.monto)}</strong>
      ),
    },
    {
      key: 'referencia',
      label: 'Referencia',
      icon: Hash,
      render: (p) => (
        <>
          <p className="font-bold">{p.referencia || 'Sin referencia'}</p>
          <p className="text-xs text-tinta/65">{nombreMetodo(p.metodo)}</p>
        </>
      ),
    },
    {
      key: 'fecha',
      label: 'Fecha',
      icon: CalendarDays,
      render: (p) => <span className="text-xs whitespace-nowrap">{formatearFecha(p.fecha)}</span>,
    },
    {
      key: 'estado',
      label: 'Estado',
      icon: CheckCircle2,
      render: (p) => <Badge estado={p.estado} />,
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (p) => (
        <RowActions>
          <RowActionButton
            icon={Eye}
            title="Ver el pago"
            tone="view"
            onClick={() => abrir('detalle', p)}
          />
          {p.estado === 'PENDIENTE' && (
            <>
              <RowActionButton
                icon={Check}
                title="Confirmar el pago"
                tone="primary"
                onClick={() => abrir('confirmar', p)}
              />
              <RowActionButton
                icon={X}
                title="Rechazar el pago"
                tone="danger"
                onClick={() => abrir('rechazar', p)}
              />
            </>
          )}
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={CreditCard}
        sobre="Operaciones"
        title="Verificación de"
        resalte="pagos"
        subtitle="Al confirmar un pago sus números quedan vendidos; al rechazarlo vuelven a estar libres."
        actions={
          esAdmin && (
            <Button to="/admin/auditoria" variant="vidrio" size="sm">
              <History /> Ver auditoría
            </Button>
          )
        }
      />
      <PanelKpiGrid
        items={[
          {
            label: 'Por verificar',
            value: PENDIENTE,
            icon: Clock,
            accent: 'ambar',
            trendText: PENDIENTE ? 'Esperan tu revisión' : 'Todo al día',
          },
          {
            label: 'Confirmados',
            value: CONFIRMADO,
            icon: CheckCircle2,
            accent: 'verde',
            trendText: 'Números vendidos',
          },
          {
            label: 'Rechazados',
            value: RECHAZADO,
            icon: XCircle,
            accent: 'rosa',
            trendText: 'Números liberados',
          },
          {
            label: 'Pagos registrados',
            value: todos,
            parte: todos ? CONFIRMADO / todos : 0,
            accent: 'petroleo',
            trendText: 'Avance de confirmación',
          },
        ]}
      />
      <PanelFilterBar {...filtros} searchPlaceholder="Buscar por persona, rifa o referencia" />
      {consulta.isError ? (
        <ErrorState onRetry={consulta.refetch} />
      ) : (
        <DataTable
          title="Comprobantes recibidos"
          subtitle="Pagos que registraron los participantes"
          icon={CreditCard}
          columns={columnas}
          data={filas}
          loading={consulta.isPending}
          rowKey="pagoId"
          itemLabel={total === 1 ? 'pago' : 'pagos'}
          emptyTitle="No hay pagos con estos filtros"
          emptyDescription="Cambia el estado o quita la búsqueda."
          {...paginacion}
        />
      )}
      {ventana?.tipo === 'detalle' && (
        <DetallePago
          pago={ventana.pago}
          onClose={cerrar}
          onConfirmar={(p) => abrir('confirmar', p)}
          onRechazar={(p) => abrir('rechazar', p)}
        />
      )}
      {ventana?.tipo === 'confirmar' && <ConfirmarPago pago={ventana.pago} onClose={cerrar} />}
      {ventana?.tipo === 'rechazar' && <RechazarPago pago={ventana.pago} onClose={cerrar} />}
    </>
  );
}
