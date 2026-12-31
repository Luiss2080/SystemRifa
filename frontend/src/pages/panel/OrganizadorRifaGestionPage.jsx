import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock, Clock, ExternalLink, Gift, Image, Lock, Presentation, Ticket, Trophy, Users, Wallet } from 'lucide-react';
import { AficheModal } from '../../components/organizador/AficheModal.jsx';
import { GanadoresRifa } from '../../components/organizador/GanadoresRifa.jsx';
import { PremiosRifa } from '../../components/organizador/PremiosRifa.jsx';
import { SorteoModal } from '../../components/organizador/SorteoModal.jsx';
import { SorteoRifa } from '../../components/organizador/SorteoRifa.jsx';
import { TableroNumeros } from '../../components/organizador/TableroNumeros.jsx';
import { PanelHero, PanelKpiGrid } from '../../components/panel/PanelKit.jsx';
import { VentasPorDia } from '../../components/panel/VentasPorDia.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, ErrorState, FullPageSpinner } from '../../components/ui/Feedback.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getReporteRifaApi } from '../../features/panel/panelApi.js';
import { getDetalleRifa, getTicketsRifa } from '../../features/rifas/publicApi.js';
import { formatearBs, formatearFecha, multiplicarMontoBs, parteDe, tiempoRestante } from '../../utils/format.js';

export function OrganizadorRifaGestionPage() {
  const { id } = useParams();
  const { esAdmin, tienePermiso } = useAuth();
  const [sorteando, setSorteando] = useState(false);
  const [creandoAfiche, setCreandoAfiche] = useState(false);

  const detalle = useQuery({ queryKey: ['rifa-detalle', id], queryFn: () => getDetalleRifa(id) });
  const tickets = useQuery({ queryKey: ['rifa-tickets', id], queryFn: () => getTicketsRifa(id) });
  const { data: reporte, error: errorReporte } = useQuery({
    queryKey: ['reporte-rifa', id],
    queryFn: () => getReporteRifaApi(id),
    enabled: esAdmin || tienePermiso('reportes', 'leer'),
  });

  if (detalle.isPending) return <FullPageSpinner message="Abriendo la rifa…" />;
  if (detalle.isError) {
    return <ErrorState title="No se pudo abrir la rifa" onRetry={detalle.refetch} />;
  }

  // La API solo entrega el reporte a quien creó la rifa o a administración.
  if (errorReporte?.response?.status === 403) {
    return (
      <EmptyState
        icon={Lock}
        title="Esta rifa es de otra persona"
        description="Solo puedes gestionar las rifas que creaste."
        action={<Button to="/organizador/rifas">Ir a mis rifas</Button>}
      />
    );
  }

  const { rifa } = detalle.data;
  const { conteos } = rifa;
  const finalizada = rifa.estado === 'FINALIZADA';
  const puede = {
    administrar: tienePermiso('rifas', 'administrar'),
    premios: tienePermiso('premios', 'crud'),
    sortear: tienePermiso('sorteos', 'realizar'),
    entregar: tienePermiso('ganadores', 'publicar'),
    adelantar: esAdmin,
  };

  const cifras = [
    {
      label: 'Números vendidos',
      value: conteos.VENDIDO,
      parte: parteDe(conteos.VENDIDO, rifa.cantidadTickets),
      accent: 'verde',
      icon: Ticket,
      trendText: `de ${rifa.cantidadTickets}`,
      texto: `Cada uno a ${formatearBs(rifa.precioTicket)}`,
    },
    reporte
      ? {
          label: 'Recaudado',
          value: formatearBs(reporte.recaudacionConfirmada),
          icon: Wallet,
          accent: 'ambar',
          trendText: 'Pagos confirmados',
          texto: `${formatearBs(reporte.recaudacionPendiente)} por verificar`,
          parte: parteDe(
            reporte.recaudacionConfirmada,
            Number(reporte.recaudacionConfirmada) + Number(reporte.recaudacionPendiente)
          ),
        }
      : {
          label: 'Ventas',
          value: formatearBs(multiplicarMontoBs(rifa.precioTicket, conteos.VENDIDO)),
          icon: Wallet,
          accent: 'ambar',
          trendText: 'Números vendidos',
          texto: 'Cantidad por su precio',
          parte: parteDe(conteos.VENDIDO, rifa.cantidadTickets),
        },
    {
      label: 'Reservas',
      value: conteos.RESERVADO,
      icon: Clock,
      accent: 'petroleo',
      trendText: `de ${rifa.cantidadTickets}`,
      texto: 'Falta pagar o verificar',
      parte: parteDe(conteos.RESERVADO, rifa.cantidadTickets),
    },
    {
      label: finalizada ? 'Premios' : 'Cierre en',
      value: finalizada ? rifa.premios.length : tiempoRestante(rifa.fechaFin),
      icon: finalizada ? Trophy : CalendarClock,
      accent: 'verde',
      trendText: finalizada ? 'Sorteados' : formatearFecha(rifa.fechaFin),
      texto: finalizada ? 'En esta rifa' : `${rifa.premios.length} ${rifa.premios.length === 1 ? 'premio' : 'premios'} en juego`,
    },
  ];

  return (
    <>
      <PanelHero
        icon={Gift}
        sobre={rifa.causa?.nombre ?? 'Sin causa asignada'}
        title={rifa.nombre}
        subtitle={rifa.descripcion}
        actions={
          <>
            <span className="rounded-full bg-white">
              <Badge estado={rifa.estado} className="h-9 px-4" />
            </span>
            <Button to={`/rifas/${id}`} variant="secondary" size="sm">
              <ExternalLink /> Ver en la web
            </Button>
            {puede.administrar && (
              <Button to={`/organizador/participantes?rifa=${id}`} variant="secondary" size="sm">
                <Users /> Participantes
              </Button>
            )}
            {!finalizada && (
              <Button variant="secondary" size="sm" onClick={() => setCreandoAfiche(true)}>
                <Image /> Afiche
              </Button>
            )}
            {puede.sortear && (!finalizada || conteos.VENDIDO > 0) && (
              <Button
                to={`/organizador/rifas/${id}/sala`}
                variant={finalizada ? 'secondary' : 'amber'}
                size="sm"
              >
                <Presentation /> Sala de sorteo
              </Button>
            )}
            {finalizada && (
              <Button to={`/rifas/${id}/resultado`} variant="amber" size="sm">
                <Trophy /> Resultado público
              </Button>
            )}
          </>
        }
      />
      <PanelKpiGrid items={cifras} />
      {finalizada ? (
        <GanadoresRifa rifa={rifa} puedeEntregar={puede.entregar} />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          <PremiosRifa rifa={rifa} puedeEditar={puede.premios} />
          <SorteoRifa rifa={rifa} puede={puede} onSortear={() => setSorteando(true)} />
        </div>
      )}
      {reporte && <VentasPorDia rifaId={rifa.rifaId} />}
      <TableroNumeros
        rifa={rifa}
        consulta={tickets}
        puedeAnular={!finalizada && puede.administrar}
      />
      {creandoAfiche && <AficheModal rifa={rifa} onClose={() => setCreandoAfiche(false)} />}
      {sorteando && (
        <SorteoModal
          rifa={rifa}
          vendidos={(tickets.data?.items ?? [])
            .filter(({ estado }) => estado === 'VENDIDO')
            .map(({ numeroTicket }) => numeroTicket)}
          onClose={() => setSorteando(false)}
        />
      )}
    </>
  );
}
