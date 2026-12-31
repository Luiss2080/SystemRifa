import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Gift, Ticket, Trophy, Wallet } from 'lucide-react';
import { getMisRifasApi, getMisSolicitudesApi } from '../../features/panel/panelApi.js';
import { formatearBs, formatearFechaCorta, multiplicarMontoBs, parteDe, sumarMontosBs, tiempoRestante } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { PanelKpiGrid } from './Kpi.jsx';
import { ListaCorta } from './ListaCorta.jsx';
import { VentasPorDia } from './VentasPorDia.jsx';

/** Resumen de quien organiza: venta de sus rifas y estado de sus solicitudes. */
export function ResumenOrganizador() {
  const { data: rifas } = useQuery({
    queryKey: ['mis-rifas', 'resumen'],
    queryFn: () => getMisRifasApi({ page: 1, limit: 50 }),
  });
  const { data: solicitudes } = useQuery({
    queryKey: ['mis-solicitudes', 'resumen'],
    queryFn: () => getMisSolicitudesApi({ page: 1, limit: 4 }),
  });
  const items = rifas?.items ?? [];
  const abiertas = items.filter(({ estado }) => estado !== 'FINALIZADA');
  const vendidos = items.reduce((n, r) => n + r.conteos.VENDIDO, 0);
  const total = items.reduce((n, r) => n + r.cantidadTickets, 0);
  const ventas = sumarMontosBs(items.map((r) => multiplicarMontoBs(r.precioTicket, r.conteos.VENDIDO)));
  const posible = sumarMontosBs(items.map((r) => multiplicarMontoBs(r.precioTicket, r.cantidadTickets)));
  const porSortear = abiertas.filter((r) => new Date(r.fechaFin) < Date.now()).length;

  return (
    <>
      <PanelKpiGrid
        items={[
          { label: 'Rifas abiertas', value: abiertas.length, icon: Gift, trendText: `de ${items.length} rifas`, texto: 'En venta o por sortear', parte: parteDe(abiertas.length, items.length) },
          { label: 'Ventas', value: formatearBs(ventas), icon: Wallet, trendText: `de ${formatearBs(posible)}`, texto: 'Si vendes todos los números', parte: parteDe(ventas, posible) },
          { label: 'Números vendidos', value: vendidos, icon: Ticket, trendText: `de ${total} números`, texto: 'Con pago confirmado', parte: parteDe(vendidos, total) },
          { label: 'Por sortear', value: porSortear, icon: Trophy, accent: 'verde', trendText: `de ${abiertas.length} abiertas`, texto: 'Ya llegaron a su cierre', parte: parteDe(porSortear, abiertas.length) },
        ]}
      />
      <VentasPorDia />
      <div className="grid gap-3 lg:grid-cols-2">
        <ListaCorta
          icon={Ticket}
          title="Venta de tus rifas"
          subtitle="Las que cierran antes"
          accent="verde"
          vacio="No tienes rifas abiertas."
          enlace={{ texto: 'Ir a mis rifas', to: '/organizador/rifas' }}
          filas={[...abiertas]
            .sort((a, b) => new Date(a.fechaFin) - new Date(b.fechaFin))
            .slice(0, 4)
            .map((r) => ({
              id: r.rifaId,
              icon: Gift,
              titulo: r.nombre,
              detalle: `${r.conteos.VENDIDO} de ${r.cantidadTickets} vendidos · ${tiempoRestante(r.fechaFin) === 'Cerrada' ? 'por sortear' : `cierra en ${tiempoRestante(r.fechaFin)}`}`,
              extra: `${Math.round(parteDe(r.conteos.VENDIDO, r.cantidadTickets) * 100)}%`,
              to: `/organizador/rifas/${r.rifaId}`,
            }))}
        />
        <ListaCorta
          icon={ClipboardList}
          title="Tus solicitudes"
          subtitle="Respuesta de administración"
          accent="ambar"
          vacio="Todavía no enviaste solicitudes."
          enlace={{ texto: 'Ir a mis solicitudes', to: '/solicitudes/mias' }}
          filas={(solicitudes?.items ?? []).map((s) => ({
            id: s.rifaSolicitadaId,
            icon: ClipboardList,
            titulo: s.nombre,
            detalle: `Cierre propuesto: ${formatearFechaCorta(s.fechaFin)}`,
            extra: <Badge estado={s.estado} />,
            to: '/solicitudes/mias',
          }))}
        />
      </div>
    </>
  );
}
