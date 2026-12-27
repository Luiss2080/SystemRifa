import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, HeartHandshake, SearchCheck, Ticket } from 'lucide-react';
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
import { formatearBs, sinTildes, sumarMontosBs } from '../utils/format.js';

const POR_PAGINA = 8;
const FILTROS_VACIOS = { texto: '', situacion: '', orden: 'urgentes' };
const ORDENES = {
  cierre: (a, b) => new Date(a.rifa.fechaFin) - new Date(b.rifa.fechaFin),
  cantidad: (a, b) => b.numeros.length - a.numeros.length,
};

export function MisTicketsPage() {
  const cliente = useQueryClient();
  const toast = useToast();
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [pagina, setPagina] = useState(1);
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

  function filtrar(cambio) {
    setFiltros((f) => ({ ...f, ...cambio }));
    setPagina(1);
  }

  if (isPending) return <CardGridSkeleton count={4} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const grupos = agruparTickets(data.items);
  const cuantos = (situacion) =>
    grupos.filter((g) => g.situacion === situacion).reduce((n, g) => n + g.numeros.length, 0);
  const aporte = sumarMontosBs(
    grupos.filter((g) => g.situacion === 'confirmado').map((g) => g.montoTotal)
  );

  const texto = sinTildes(filtros.texto);
  const visibles = grupos.filter(
    (g) =>
      (!filtros.situacion || g.situacion === filtros.situacion) &&
      (sinTildes(g.nombre).includes(texto) || g.numeros.some((n) => String(n) === texto))
  );
  if (ORDENES[filtros.orden]) visibles.sort(ORDENES[filtros.orden]);

  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const actual = Math.min(pagina, paginas);
  const inicio = (actual - 1) * POR_PAGINA;
  const enPagina = visibles.slice(inicio, inicio + POR_PAGINA);

  return (
    <>
      <PanelHero
        icon={Ticket}
        sobre="Participar"
        title="Tus números"
        resalte="en juego"
        subtitle="Paga antes de que venza la reserva y espera el sorteo."
      />
      <PanelKpiGrid
        items={[
          { label: 'Confirmados', value: cuantos('confirmado'), icon: CheckCircle2, trendText: 'Entran al sorteo' },
          { label: 'Por pagar', value: cuantos('reservado'), icon: Clock, trendText: 'Vencen en 15 min' },
          { label: 'En verificación', value: cuantos('verificando'), icon: SearchCheck, trendText: 'Pago enviado' },
          { label: 'Tu aporte', value: formatearBs(aporte), icon: HeartHandshake, accent: 'verde', trendText: 'A causas solidarias' },
        ]}
      />
      <PanelFilterBar
        searchValue={filtros.texto}
        onSearchChange={(valor) => filtrar({ texto: valor })}
        searchPlaceholder="Rifa o número exacto"
        hasActiveFilters={filtros !== FILTROS_VACIOS}
        onResetFilters={() => {
          setFiltros(FILTROS_VACIOS);
          setPagina(1);
        }}
        selects={[
          {
            label: 'Situación',
            value: filtros.situacion,
            onChange: (situacion) => filtrar({ situacion }),
            options: [
              { value: '', label: 'Todas' },
              ...Object.entries(SITUACIONES).map(([value, s]) => ({ value, label: s.texto })),
            ],
          },
          {
            label: 'Ordenar por',
            value: filtros.orden,
            onChange: (orden) => filtrar({ orden }),
            options: [
              { value: 'urgentes', label: 'Lo más urgente' },
              { value: 'cierre', label: 'Cierre más cercano' },
              { value: 'cantidad', label: 'Más números' },
            ],
          },
        ]}
        rightActions={
          <Button to="/explorar" className="h-11">
            <Ticket /> Elegir más números
          </Button>
        }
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
          <div className="escalonado grid gap-3 lg:grid-cols-2">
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
          {paginas > 1 && (
            <PaginationCard
              page={actual}
              totalPages={paginas}
              total={visibles.length}
              showingFrom={inicio + 1}
              showingTo={inicio + enPagina.length}
              onPageChange={setPagina}
              itemLabel="talones"
              className="rounded-2xl border"
            />
          )}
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
        message={`Otra persona podrá tomar ${porLiberar?.numeros.length === 1 ? 'el número' : 'los números'} ${porLiberar?.numeros.join(', ')} de «${porLiberar?.nombre}».`}
      />
    </>
  );
}
