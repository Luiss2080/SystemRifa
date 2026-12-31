import { useQuery } from '@tanstack/react-query';
import { Clock, Gift, HeartHandshake, Ticket, Trophy } from 'lucide-react';
import { getCatalogoRifas, getMisTickets } from '../../features/rifas/publicApi.js';
import { formatearBs, multiplicarMontoBs, parteDe, sumarMontosBs, tiempoRestante } from '../../utils/format.js';
import { ResumenLogros } from '../logros/ResumenLogros.jsx';
import { Badge } from '../ui/Badge.jsx';
import { PanelKpiGrid } from './Kpi.jsx';
import { ListaCorta } from './ListaCorta.jsx';

/** Resumen de quien participa: sus números, lo aportado y rifas para seguir jugando. */
export function ResumenParticipante() {
  const { data: mios } = useQuery({ queryKey: ['mis-tickets'], queryFn: getMisTickets });
  const { data: catalogo } = useQuery({
    queryKey: ['catalogo', 'resumen'],
    queryFn: () => getCatalogoRifas({ page: 1, limit: 4 }),
  });
  const tickets = mios?.items ?? [];
  const pagados = tickets.filter(({ estado }) => estado === 'VENDIDO');
  const reservados = tickets.filter(({ estado }) => estado === 'RESERVADO');
  const aporte = sumarMontosBs(pagados.map((t) => multiplicarMontoBs(t.rifa.precioTicket, 1)));
  const tomados = pagados.length + reservados.length;
  const cuentaRifas = (lista) => new Set(lista.map((t) => t.rifaId)).size;
  const misRifas = cuentaRifas(tickets);
  const enJuego = cuentaRifas(tickets.filter((t) => t.rifa.estado !== 'FINALIZADA'));

  return (
    <>
      <PanelKpiGrid
        items={[
          { label: 'Números confirmados', value: pagados.length, icon: Ticket, trendText: `de ${tomados} números`, texto: 'Entran al sorteo', parte: parteDe(pagados.length, tomados) },
          { label: 'Reservas', value: reservados.length, icon: Clock, trendText: `de ${tomados} números`, texto: 'Falta pagar o verificar', parte: parteDe(reservados.length, tomados) },
          { label: 'Rifas en juego', value: enJuego, icon: Trophy, trendText: `de ${misRifas} rifas`, texto: 'Esperan su sorteo', parte: parteDe(enJuego, misRifas) },
          { label: 'Tu aporte', value: formatearBs(aporte), icon: HeartHandshake, accent: 'verde', trendText: 'Pagos confirmados', texto: 'A causas solidarias' },
        ]}
      />
      <ResumenLogros />
      <div className="grid gap-3 lg:grid-cols-2">
        <ListaCorta
          icon={Ticket}
          title="Tus últimos números"
          subtitle="Reservas y compras"
          accent="ambar"
          vacio="Todavía no elegiste números."
          enlace={{ texto: 'Ir a mis tickets', to: '/mis-tickets' }}
          filas={tickets.slice(0, 4).map((t) => ({
            id: t.ticketId,
            icon: Ticket,
            titulo: `Número ${t.numeroTicket}`,
            detalle: t.rifa.nombre,
            extra: <Badge estado={t.estado} />,
            to: '/mis-tickets',
          }))}
        />
        <ListaCorta
          icon={Gift}
          title="Rifas que cierran pronto"
          subtitle="Elige antes de que se acaben"
          accent="verde"
          vacio="Ahora no hay rifas abiertas."
          enlace={{ texto: 'Ver el catálogo', to: '/explorar' }}
          filas={(catalogo?.items ?? []).map((r) => ({
            id: r.rifaId,
            icon: Gift,
            titulo: r.premios?.[0]?.nombre ?? r.nombre,
            detalle: `${r.ticketsDisponibles} números libres · cierra en ${tiempoRestante(r.fechaFin)}`,
            extra: formatearBs(r.precioTicket),
            to: `/rifas/${r.rifaId}`,
          }))}
        />
      </div>
    </>
  );
}
