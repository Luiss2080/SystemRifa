import { useQuery } from '@tanstack/react-query';
import { ClipboardList, CreditCard, Gift, HeartHandshake, MessageSquareText, Ticket, Users, Wallet } from 'lucide-react';
import { motivoPorId } from '../../datos/consultas.js';
import { getConsultasApi } from '../../features/atencion/atencionApi.js';
import {
  getPagosAdminApi,
  getReporteCausasApi,
  getReporteResumenApi,
  getSolicitudesAdminApi,
} from '../../features/panel/panelApi.js';
import { formatearBs, formatearFechaCorta, parteDe } from '../../utils/format.js';
import { BarrasDinero, Dona } from './Graficos.jsx';
import { PanelCard } from './Hero.jsx';
import { PanelKpiGrid } from './Kpi.jsx';
import { ListaCorta } from './ListaCorta.jsx';

const FILAS = 4;

/** Resumen de administración: dinero, casos por atender y avance de las causas. */
export function ResumenAdmin() {
  const { data: resumen } = useQuery({ queryKey: ['reporte-resumen'], queryFn: getReporteResumenApi });
  const { data: causas } = useQuery({ queryKey: ['reporte-causas'], queryFn: getReporteCausasApi });
  const { data: pagos } = useQuery({
    queryKey: ['admin-pagos', 'resumen'],
    queryFn: () => getPagosAdminApi({ page: 1, limit: FILAS, estado: 'PENDIENTE' }),
  });
  const { data: solicitudes } = useQuery({
    queryKey: ['admin-solicitudes', 'resumen'],
    queryFn: () => getSolicitudesAdminApi({ page: 1, limit: FILAS, estado: 'REVISION' }),
  });

  const { data: consultas } = useQuery({
    queryKey: ['admin-consultas', 'inicio'],
    queryFn: () => getConsultasApi({ page: 1, limit: FILAS, estado: 'NUEVA' }),
  });

  const confirmado = Number(resumen?.recaudacionTotalConfirmada ?? 0);
  const pendiente = Number(resumen?.recaudacionTotalPendiente ?? 0);
  const activas = resumen?.usuarios.activos ?? 0;
  const registradas = resumen?.usuarios.totales ?? 0;
  const rifas = resumen?.rifasPorEstado ?? {};
  const recaudado = (causas?.items ?? [])
    .map(({ nombre, recaudadoConfirmado }) => ({ nombre, valor: Number(recaudadoConfirmado) }))
    .filter(({ valor }) => valor > 0)
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 6);

  return (
    <>
      <PanelKpiGrid
        items={[
          { label: 'Recaudado', value: formatearBs(confirmado), icon: Wallet, trendText: `de ${formatearBs(confirmado + pendiente)}`, texto: 'Pagos confirmados', parte: parteDe(confirmado, confirmado + pendiente) },
          { label: 'Por verificar', value: formatearBs(pendiente), icon: CreditCard, trendText: `Pagos en espera: ${pagos?.pagination.total ?? 0}`, texto: 'Parte de lo enviado', parte: parteDe(pendiente, confirmado + pendiente) },
          { label: 'Números vendidos', value: resumen?.ticketsVendidos ?? 0, icon: Ticket, trendText: 'En todas las rifas', texto: 'Con pago confirmado' },
          { label: 'Cuentas activas', value: activas, icon: Users, accent: 'verde', trendText: `de ${registradas} registradas`, texto: 'Pueden ingresar', parte: parteDe(activas, registradas) },
        ]}
      />
      <div className="grid gap-3 xl:grid-cols-[1.5fr_1fr]">
        <PanelCard icon={HeartHandshake} title="Recaudado por causa" subtitle="Solo pagos confirmados" accent="verde">
          {recaudado.length > 0 ? (
            <BarrasDinero datos={recaudado} />
          ) : (
            <p className="m-auto py-8 text-sm text-tinta/70">Todavía no hay pagos confirmados.</p>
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
      <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
        <ListaCorta
          icon={CreditCard}
          title="Pagos por verificar"
          subtitle="Los más recientes"
          accent="ambar"
          vacio="No hay pagos en espera."
          enlace={{ texto: 'Ir a pagos', to: '/admin/pagos' }}
          filas={(pagos?.items ?? []).map((p) => ({
            id: p.pagoId,
            icon: CreditCard,
            titulo: p.rifa?.nombre ?? `Pago ${p.pagoId}`,
            detalle: p.usuario?.alias ? `@${p.usuario.alias}` : `Pago ${p.pagoId}`,
            extra: formatearBs(p.monto),
            to: '/admin/pagos',
          }))}
        />
        <ListaCorta
          icon={ClipboardList}
          title="Solicitudes en revisión"
          subtitle="Campañas que esperan respuesta"
          accent="petroleo"
          vacio="No hay solicitudes pendientes."
          enlace={{ texto: 'Ir a solicitudes', to: '/admin/solicitudes' }}
          filas={(solicitudes?.items ?? []).map((s) => ({
            id: s.rifaSolicitadaId,
            icon: ClipboardList,
            titulo: s.nombre,
            detalle: `${s.cantidadTickets} números a ${formatearBs(s.precioTicket)}`,
            extra: formatearFechaCorta(s.fechaFin),
            to: '/admin/solicitudes',
          }))}
        />
        <ListaCorta
          icon={MessageSquareText}
          title="Consultas nuevas"
          subtitle="Mensajes que esperan respuesta"
          accent="verde"
          className="lg:max-xl:col-span-2"
          vacio="No hay consultas nuevas."
          enlace={{ texto: 'Ir a consultas', to: '/admin/consultas' }}
          filas={(consultas?.items ?? []).map((c) => ({
            id: c.consultaId,
            icon: motivoPorId(c.motivo).icono,
            titulo: c.nombre,
            detalle: c.mensaje,
            extra: formatearFechaCorta(c.creadoEn),
            to: '/admin/consultas',
          }))}
        />
      </div>
    </>
  );
}
