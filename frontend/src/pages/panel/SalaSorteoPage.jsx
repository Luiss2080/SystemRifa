import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CircleSlash, Lock } from 'lucide-react';
import { clavesRifa, COLORES_BOLILLO } from '../../components/organizador/claves.js';
import { BarraSala } from '../../components/organizador/sala/BarraSala.jsx';
import { PreviaSala } from '../../components/organizador/sala/PreviaSala.jsx';
import { FinalSala, GanadorSala, MezclaSala } from '../../components/organizador/sala/RevelarSala.jsx';
import { Bolillo, Chispas, Franja } from '../../components/ui/Adornos.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, ErrorState, FullPageSpinner } from '../../components/ui/Feedback.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getReporteRifaApi, realizarSorteoApi } from '../../features/panel/panelApi.js';
import { getDetalleRifa, getResultadoRifa, getTicketsRifa } from '../../features/rifas/publicApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { useSonido } from '../../hooks/useSonido.js';

const MEZCLA_S = 3.6;

/** Avisos de la sala, centrados sobre el mismo fondo. */
function Aviso({ children }) {
  return (
    <main className="noche relative isolate flex min-h-dvh items-center justify-center p-6">
      <Chispas />
      <div className="w-full max-w-xl text-tinta">{children}</div>
    </main>
  );
}

/** Sala para proyectar: sortea una sola vez en el servidor y revela premio por premio. */
export function SalaSorteoPage() {
  const { id } = useParams();
  const { esAdmin } = useAuth();
  const sonido = useSonido();
  const [recien, setRecien] = useState(null);
  const [fase, setFase] = useState('previa');
  const [indice, setIndice] = useState(0);
  const [ocupado, ejecutar] = useAccion(clavesRifa(id));

  const detalle = useQuery({ queryKey: ['rifa-detalle', id], queryFn: () => getDetalleRifa(id) });
  const tickets = useQuery({ queryKey: ['rifa-tickets', id], queryFn: () => getTicketsRifa(id) });
  // La API solo entrega el reporte a quien creó la rifa o a administración.
  const reporte = useQuery({ queryKey: ['reporte-rifa', id], queryFn: () => getReporteRifaApi(id) });
  const finalizada = detalle.data?.rifa.estado === 'FINALIZADA';
  const resultado = useQuery({
    queryKey: ['rifa-resultado', id],
    queryFn: () => getResultadoRifa(id),
    enabled: finalizada,
  });

  useEffect(() => {
    if (fase !== 'mezcla') return undefined;
    const espera = setTimeout(() => setFase('ganador'), MEZCLA_S * 1000);
    return () => clearTimeout(espera);
  }, [fase, indice]);

  if (detalle.isError || tickets.isError) {
    return (
      <Aviso>
        <ErrorState
          title="No se pudo abrir la sala"
          onRetry={() => {
            detalle.refetch();
            tickets.refetch();
          }}
        />
      </Aviso>
    );
  }
  if (detalle.isPending || tickets.isPending || (finalizada && !recien && resultado.isPending)) {
    return <FullPageSpinner message="Preparando la sala…" />;
  }
  if (reporte.error?.response?.status === 403) {
    return (
      <Aviso>
        <EmptyState
          icon={Lock}
          title="Esta rifa es de otra persona"
          description="Solo puedes sortear las rifas que creaste."
          action={<Button to="/organizador/rifas">Ir a mis rifas</Button>}
        />
      </Aviso>
    );
  }

  const { rifa } = detalle.data;
  const sorteo = recien ? null : resultado.data?.sorteo;
  if (finalizada && !recien && !sorteo) {
    return (
      <Aviso>
        <EmptyState
          icon={CircleSlash}
          title="Esta rifa cerró sin sorteo"
          description="No se vendieron números, así que no hay resultado para mostrar."
          action={<Button to={`/organizador/rifas/${id}`}>Volver a la gestión</Button>}
        />
      </Aviso>
    );
  }

  const premiados = resultado.data?.premios.filter((p) => p.numeroTicketGanador) ?? [];
  const aliasDe = new Map(premiados.map((p) => [p.premioId, p.ganador?.alias]));
  const ganadores = (
    recien ??
    premiados.map((p) => ({
      premioId: p.premioId,
      premio: p.nombre,
      numeroTicket: p.numeroTicketGanador,
    }))
  ).map((g) => ({ ...g, alias: aliasDe.get(g.premioId) }));
  const numeros = tickets.data.items
    .filter(({ estado }) => estado === 'VENDIDO')
    .map(({ numeroTicket }) => numeroTicket);
  const revelados = { previa: 0, mezcla: indice, ganador: indice + 1 }[fase] ?? ganadores.length;

  function mezclar(posicion) {
    setIndice(posicion);
    setFase('mezcla');
    sonido.sortear(MEZCLA_S);
  }
  async function sortear(datos) {
    const respuesta = await ejecutar(() => realizarSorteoApi(id, datos), {
      error: 'No se pudo realizar el sorteo',
    });
    if (!respuesta) return;
    setRecien(respuesta.ganadores);
    mezclar(0);
  }

  return (
    <main className="noche relative isolate flex min-h-dvh flex-col overflow-hidden">
      <Chispas />
      <BarraSala rifaId={id} sonido={sonido} bloqueada={ocupado || fase === 'mezcla'} />
      <div
        key={`${fase}-${indice}`}
        className="relative flex flex-1 items-center justify-center px-5 py-6 sm:px-10"
      >
        {fase === 'previa' && (
          <PreviaSala
            rifa={rifa}
            numeros={numeros}
            sorteo={sorteo}
            ocupado={ocupado}
            puedeAdelantar={esAdmin}
            onSortear={sortear}
            onRepetir={() => mezclar(0)}
          />
        )}
        {fase === 'mezcla' && (
          <MezclaSala
            premio={ganadores[indice].premio}
            orden={indice + 1}
            total={ganadores.length}
            numeros={numeros}
          />
        )}
        {fase === 'ganador' && (
          <GanadorSala
            ganador={ganadores[indice]}
            orden={indice + 1}
            total={ganadores.length}
            onSeguir={() =>
              indice + 1 < ganadores.length ? mezclar(indice + 1) : setFase('final')
            }
          />
        )}
        {fase === 'final' && (
          <FinalSala
            rifa={rifa}
            ganadores={ganadores}
            esRepeticion={!recien}
            onRepetir={() => mezclar(0)}
          />
        )}
      </div>
      {fase !== 'final' && (
        <ul
          aria-label="Premios"
          className="flex flex-wrap justify-center gap-2.5 bg-tinta/50 px-4 py-4 pb-6"
        >
          {(ganadores.length ? ganadores : rifa.premios).map((p, i) => (
            <li
              key={p.premioId}
              className={`flex items-center gap-2.5 rounded-full border py-1.5 pr-4 pl-1.5 text-sm font-bold transition duration-500 ${i === indice && fase !== 'previa' ? 'border-ambar bg-ambar text-tinta' : 'border-white/25 bg-white/10'}`}
            >
              <Bolillo
                numero={i < revelados ? p.numeroTicket : '?'}
                color={COLORES_BOLILLO[i % 3]}
                className="size-9 text-xs"
              />
              {p.premio ?? p.nombre}
            </li>
          ))}
        </ul>
      )}
      <Franja className="absolute inset-x-0 bottom-0" />
    </main>
  );
}
