import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, SearchX } from 'lucide-react';
import { CabeceraRifa } from '../components/rifas/CabeceraRifa.jsx';
import { CausaRifa } from '../components/rifas/CausaRifa.jsx';
import { ModalPago } from '../components/rifas/ModalPago.jsx';
import { Premios } from '../components/rifas/Premios.jsx';
import { ResumenCompra } from '../components/rifas/ResumenCompra.jsx';
import { Tablero } from '../components/rifas/Tablero.jsx';
import { useSeleccion } from '../components/rifas/useSeleccion.js';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState, FullPageSpinner } from '../components/ui/Feedback.jsx';
import { StepIndicator } from '../components/ui/Stepper.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import {
  getDetalleRifa,
  getMisTickets,
  getTicketsRifa,
  reservarTicketsRifa,
} from '../features/rifas/publicApi.js';
import { extraerErrorApi } from '../utils/apiError.js';

const PASOS = [
  { label: 'Elige tus números', hint: 'Hasta 10 por reserva' },
  { label: 'Reserva', hint: 'Quedan bloqueados 15 minutos' },
  { label: 'Paga y registra', hint: 'Administración lo verifica' },
];
const CADA_10_S = 10_000;

export function RifaDetallePage() {
  const { id } = useParams();
  const detalle = useQuery({ queryKey: ['rifa-detalle', id], queryFn: () => getDetalleRifa(id) });

  if (detalle.isPending) return <FullPageSpinner message="Preparando el tablero…" />;
  if (detalle.isError) {
    const noExiste = [400, 404].includes(detalle.error.response?.status);
    return (
      <div className="tono-verde seccion flex-1">
        {noExiste ? (
          <EmptyState
            icon={SearchX}
            title="No encontramos esta rifa"
            description="Puede que el enlace esté incompleto o que la rifa ya no exista."
            action={<Button to="/explorar">Ver rifas abiertas</Button>}
          />
        ) : (
          <ErrorState onRetry={detalle.refetch} />
        )}
      </div>
    );
  }
  return <Detalle key={id} rifa={detalle.data.rifa} />;
}

function Detalle({ rifa }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const cliente = useQueryClient();
  const toast = useToast();
  const { autenticado } = useAuth();
  const [reserva, setReserva] = useState(null);
  const [ocupados, setOcupados] = useState([]);
  const clave = String(rifa.rifaId);

  const mapa = useQuery({
    queryKey: ['rifa-tickets', clave],
    queryFn: () => getTicketsRifa(rifa.rifaId),
    refetchInterval: CADA_10_S,
  });
  const tickets = mapa.data?.items ?? [];
  const seleccion = useSeleccion(rifa.rifaId, tickets);
  const abierta = rifa.estado !== 'FINALIZADA' && new Date(rifa.fechaFin) > new Date();

  const reservar = useMutation({
    mutationFn: async () => {
      const hecha = await reservarTicketsRifa(rifa.rifaId, seleccion.elegidos);
      const { items } = await getMisTickets();
      const ticketIds = items
        .filter(
          (t) =>
            t.rifaId === rifa.rifaId &&
            t.estado === 'RESERVADO' &&
            !t.pagoId &&
            hecha.numeros.includes(t.numeroTicket)
        )
        .map((t) => t.ticketId);
      return { ...hecha, ticketIds, nombre: rifa.nombre };
    },
    onSuccess: (hecha) => {
      seleccion.limpiar();
      setReserva(hecha);
      cliente.invalidateQueries({ queryKey: ['mis-tickets'] });
    },
    onError: (err) => {
      const { message, details } = extraerErrorApi(err);
      if (Array.isArray(details?.noDisponibles)) {
        setOcupados(details.noDisponibles);
        seleccion.quitar(details.noDisponibles);
      } else {
        toast.error('No se pudo reservar', message);
      }
    },
    onSettled: () => {
      cliente.invalidateQueries({ queryKey: ['rifa-tickets', clave] });
      cliente.invalidateQueries({ queryKey: ['rifa-detalle', clave] });
    },
  });

  function alReservar() {
    setOcupados([]);
    if (autenticado) {
      reservar.mutate();
    } else {
      navigate('/login', { state: { from: pathname } });
    }
  }

  return (
    <>
      <CabeceraRifa rifa={rifa} abierta={abierta} />

      <section className="tono-verde seccion">
        {abierta && (
          <div className="mb-5 max-sm:hidden">
            <StepIndicator
              steps={PASOS}
              currentStep={reserva ? 2 : Number(seleccion.elegidos.length > 0)}
            />
          </div>
        )}
        {ocupados.length > 0 && (
          <p
            role="alert"
            className="mb-5 flex animate-aparecer items-center gap-3 rounded-2xl border border-ambar bg-ambar/25 p-3.5 text-sm font-semibold"
          >
            <AlertTriangle className="size-5 shrink-0 text-ambar-oscuro" aria-hidden="true" />
            Alguien tomó antes {ocupados.length === 1 ? 'el número' : 'los números'}{' '}
            {ocupados.join(', ')}. Guardamos el resto de tu selección.
          </p>
        )}
        {mapa.isPending && <FullPageSpinner message="Cargando los números…" />}
        {mapa.isError && <ErrorState onRetry={mapa.refetch} />}
        {mapa.isSuccess && (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <Tablero
              tickets={tickets}
              seleccion={seleccion}
              abierta={abierta}
              actualizando={mapa.isFetching}
              onActualizar={mapa.refetch}
            />
            <ResumenCompra
              rifa={rifa}
              seleccion={seleccion}
              abierta={abierta}
              autenticado={autenticado}
              reservando={reservar.isPending}
              onReservar={alReservar}
            />
          </div>
        )}
      </section>

      {rifa.premios?.length > 0 && <Premios premios={rifa.premios} />}
      {rifa.causa && <CausaRifa causa={rifa.causa} />}
      <ModalPago reserva={reserva} onClose={() => setReserva(null)} />
    </>
  );
}
