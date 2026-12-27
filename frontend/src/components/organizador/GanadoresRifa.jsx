import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck, CircleSlash, PackageCheck, Trophy } from 'lucide-react';
import { getResultadoRifa } from '../../features/rifas/publicApi.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';
import { PanelCard } from '../panel/PanelKit.jsx';
import { Bolillo } from '../ui/Adornos.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { ErrorState } from '../ui/Feedback.jsx';
import { CardGridSkeleton } from '../ui/Skeleton.jsx';
import { COLORES_BOLILLO } from './claves.js';
import { EntregaModal } from './EntregaModal.jsx';

/** Ganadores de una rifa finalizada y estado de cada entrega. */
export function GanadoresRifa({ rifa, puedeEntregar }) {
  const [entrega, setEntrega] = useState(null);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['rifa-resultado', String(rifa.rifaId)],
    queryFn: () => getResultadoRifa(rifa.rifaId),
  });

  if (isPending) return <CardGridSkeleton count={2} className="sm:grid-cols-2" />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const { sorteo } = data;
  const premios = sorteo ? data.premios : [];
  const entregados = premios.filter((p) => p.reclamado).length;

  return (
    <PanelCard
      icon={sorteo ? Trophy : CircleSlash}
      title={sorteo ? 'Ganadores y entregas' : 'Rifa cerrada sin sorteo'}
      subtitle={
        sorteo
          ? `Sorteo del ${formatearFecha(sorteo.fecha)}`
          : 'No se vendieron números, así que no hubo ganadores.'
      }
      accent="ambar"
      actions={
        sorteo && (
          <span className="flex items-center gap-1.5 rounded-full bg-(--acento)/20 px-3 py-1 text-xs font-bold">
            <CalendarCheck className="size-3.5" aria-hidden="true" />
            Entregados: {entregados} de {premios.length}
          </span>
        )
      }
    >
      {sorteo?.observacion && (
        <p className="mb-3 rounded-xl bg-(--acento)/12 p-3 text-sm">{sorteo.observacion}</p>
      )}
      <ul className={`escalonado grid gap-3 ${premios.length > 1 ? 'lg:grid-cols-2' : ''}`}>
        {premios.map((premio, i) => (
          <li
            key={premio.premioId}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-tinta/10 p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <Bolillo
              numero={premio.numeroTicketGanador ?? '–'}
              color={COLORES_BOLILLO[i % 3]}
              className="size-14 text-lg"
            />
            <div className="min-w-0 flex-1">
              <p className="leading-tight font-extrabold">{premio.nombre}</p>
              <p className="text-xs text-tinta/70">
                {premio.valor && `${formatearBs(premio.valor)} · `}
                {premio.ganador
                  ? `@${premio.ganador.alias} (${premio.ganador.iniciales})`
                  : 'Sin ganador'}
              </p>
            </div>
            {premio.reclamado && <Badge color="emerald">Entregado</Badge>}
            {!premio.reclamado && premio.numeroTicketGanador && puedeEntregar && (
              <Button size="sm" onClick={() => setEntrega(premio)}>
                <PackageCheck /> Registrar entrega
              </Button>
            )}
          </li>
        ))}
      </ul>
      {entrega && (
        <EntregaModal rifaId={rifa.rifaId} premio={entrega} onClose={() => setEntrega(null)} />
      )}
    </PanelCard>
  );
}
