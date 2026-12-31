import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, Hash, HeartHandshake, SearchCheck, Ticket, Wallet } from 'lucide-react';
import { ModalBoleto } from '../components/boleto/ModalBoleto.jsx';
import { agruparTickets, SITUACIONES } from '../components/cuenta/situaciones.js';
import { TalonRifa } from '../components/cuenta/TalonRifa.jsx';
import { PanelFilterBar, PanelHero, PanelKpiGrid } from '../components/panel/PanelKit.jsx';
import { ModalPago } from '../components/rifas/ModalPago.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { ConfirmModal } from '../components/ui/Modal.jsx';
import { PaginationCard } from '../components/ui/Paginacion.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { getMisTickets, liberarReservasRifa } from '../features/rifas/publicApi.js';
import { extraerErrorApi } from '../utils/apiError.js';
import { formatearBs, formatearFechaCorta, formatearMonto, parteDe, sumarMontosBs } from '../utils/format.js';
import { useFiltros } from '../hooks/useFiltros.js';
import { usePaginas } from '../hooks/usePaginas.js';

const POR_PAGINA = 8;
const FILTROS = [
  {
    label: 'Situación',
    options: [
      { value: '', label: 'Todas' },
      ...Object.entries(SITUACIONES).map(([value, { texto }]) => ({ value, label: texto.replace(/^Números /, '').replace(/^./, (l) => l.toUpperCase()) })),
    ],
    cumple: (g, v) => g.situacion === v,
  },
];
const ORDENES = [
  { value: 'urgentes', label: 'Lo más urgente' },
  {
    value: 'cierre',
    label: 'Cierre más cercano',
    comparar: (a, b) => new Date(a.rifa.fechaFin) - new Date(b.rifa.fechaFin),
  },
  { value: 'cantidad', label: 'Más números', comparar: (a, b) => b.numeros.length - a.numeros.length },
];
const campos = (g) => [g.nombre, ...g.numeros.map(String)];
const CSV = [
  { label: 'Rifa', csv: (g) => g.nombre },
  { label: 'Situación', csv: (g) => SITUACIONES[g.situacion].texto },
  { label: 'Números', csv: (g) => g.numeros.join(', ') },
  { label: 'Monto (Bs)', csv: (g) => formatearMonto(g.montoTotal) },
  { label: 'Cierre', csv: (g) => formatearFechaCorta(g.rifa.fechaFin) },
];

export function MisTicketsPage() {
  const cliente = useQueryClient();
  const toast = useToast();
  const [porPagar, setPorPagar] = useState(null);
  const [porLiberar, setPorLiberar] = useState(null);
  const [boleto, setBoleto] = useState(null);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['mis-tickets'],
    queryFn: getMisTickets,
    refetchInterval: 15_000,
  });

  const liberar = useMutation({
    mutationFn: ({ rifaId, numeros }) => liberarReservasRifa(rifaId, numeros),
    onSuccess: () => {
      cliente.invalidateQueries({ queryKey: ['mis-tickets'] });
      toast.info('Reserva liberada', 'Tus números volvieron a quedar libres.');
      setPorLiberar(null);
    },
    onError: (err) => toast.error('No se pudo liberar', extraerErrorApi(err).message),
  });

  const grupos = useMemo(() => agruparTickets(data?.items ?? []), [data]);
  const { visibles, barra } = useFiltros(grupos, { campos, filtros: FILTROS, ordenes: ORDENES });
  const { enPagina, paginacion } = usePaginas(visibles, POR_PAGINA);

  if (isPending) return <CardGridSkeleton count={4} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const cuantos = (situacion) =>
    grupos.filter((g) => g.situacion === situacion).reduce((n, g) => n + g.numeros.length, 0);
  const aporte = sumarMontosBs(
    grupos.filter((g) => g.situacion === 'confirmado').map((g) => g.montoTotal)
  );

  const [confirmados, reservados, verificando] = ['confirmado', 'reservado', 'verificando'].map(cuantos);
  const total = confirmados + reservados + verificando;
  const causas = new Set(grupos.filter((g) => g.situacion === 'confirmado').map((g) => g.rifaId)).size;

  return (
    <>
      <PanelHero
        icon={Ticket}
        title="Tus números"
        resalte="en juego"
        subtitle="Paga antes de que venza la reserva y espera el sorteo."
        actions={
          <Button to="/explorar" variant="amber">
            <Ticket /> Elegir más números
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Confirmados', value: confirmados, icon: CheckCircle2, trendText: `de ${total} números`, texto: 'Entran al sorteo', parte: parteDe(confirmados, total) },
          { label: 'Por pagar', value: reservados, icon: Clock, trendText: `de ${total} números`, texto: 'Se liberan si vence la reserva', parte: parteDe(reservados, total) },
          { label: 'En verificación', value: verificando, icon: SearchCheck, trendText: `de ${total} números`, texto: 'Pago enviado', parte: parteDe(verificando, total) },
          { label: 'Tu aporte', value: formatearBs(aporte), icon: HeartHandshake, accent: 'verde', trendText: `En ${causas} ${causas === 1 ? 'rifa' : 'rifas'}`, texto: 'A causas solidarias' },
        ]}
      />
      <PanelFilterBar
        {...barra}
        csv={{ nombre: 'mis-tickets', columnas: CSV, filas: visibles }}
        searchPlaceholder="Rifa o número"
      />
      {enPagina.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={grupos.length ? 'Ningún talón coincide' : 'Todavía no tienes números'}
          description={
            grupos.length
              ? 'Cambia los filtros para ver el resto de tus números.'
              : 'Elige una rifa, toca los números que te gusten y los verás aquí.'
          }
          action={!grupos.length && <Button to="/explorar">Ver rifas abiertas</Button>}
        />
      ) : (
        <>
          <div className="escalonado grid gap-3 lg:grid-cols-2 lg:[&>:last-child:nth-child(odd)]:col-span-2">
            {enPagina.map((grupo) => (
              <TalonRifa
                key={grupo.id}
                grupo={grupo}
                onPagar={setPorPagar}
                onLiberar={setPorLiberar}
                onBoleto={setBoleto}
              />
            ))}
          </div>
          <PaginationCard {...paginacion} itemLabel="talones" className="rounded-2xl border" />
        </>
      )}
      {boleto && <ModalBoleto grupo={boleto} onClose={() => setBoleto(null)} />}
      <ModalPago reserva={porPagar} onClose={() => setPorPagar(null)} />
      <ConfirmModal
        open={Boolean(porLiberar)}
        onClose={() => setPorLiberar(null)}
        onConfirm={() => liberar.mutate(porLiberar)}
        loading={liberar.isPending}
        title="¿Liberar estos números?"
        confirmText="Liberar"
        datos={[
          [Ticket, 'Rifa', porLiberar?.nombre],
          [Hash, 'Números', porLiberar?.numeros.join(', ')],
          [Wallet, 'Monto', formatearBs(porLiberar?.montoTotal ?? 0)],
        ]}
        message={`Otra persona podrá tomar ${porLiberar?.numeros.length === 1 ? 'el número' : 'los números'} ${porLiberar?.numeros.join(', ')} de «${porLiberar?.nombre}».`}
      />
    </>
  );
}
