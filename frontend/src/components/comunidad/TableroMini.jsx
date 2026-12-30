import { useQuery } from '@tanstack/react-query';
import { getTicketsRifa } from '../../features/rifas/publicApi.js';

const MAX_CASILLAS = 120;
const COLORES = { DISPONIBLE: 'bg-verde', RESERVADO: 'bg-ambar', VENDIDO: 'bg-petroleo' };
const LEYENDA = [
  ['DISPONIBLE', 'libres'],
  ['RESERVADO', 'reservados'],
  ['VENDIDO', 'vendidos'],
];

/** Tablero en miniatura: un cuadro por número, con el color de su estado. */
export function TableroMini({ rifaId }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ['rifa-tickets', String(rifaId)],
    queryFn: () => getTicketsRifa(rifaId),
  });

  if (isPending) return <div className="h-32 animate-pulse rounded-2xl bg-tinta/5" />;
  if (isError) return <p className="text-sm text-tinta/70">No se pudo cargar el tablero.</p>;

  const numeros = data.items;
  const cuantos = (estado) => numeros.filter((t) => t.estado === estado).length;
  const ocultos = numeros.length - MAX_CASILLAS;

  return (
    <div className="rounded-2xl border border-tinta/10 bg-nube p-3">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(1.6rem,1fr))] gap-1">
        {numeros.slice(0, MAX_CASILLAS).map(({ ticketId, numeroTicket, estado }, i) => (
          <span
            key={ticketId}
            title={`Número ${numeroTicket}`}
            style={{ animationDelay: `${Math.min(i * 6, 500)}ms` }}
            className={`flex h-6 animate-brotar items-center justify-center rounded-md text-[10px] font-bold tabular-nums ${COLORES[estado] ?? 'bg-tinta/20'} ${estado === 'VENDIDO' ? 'text-white' : 'text-tinta'}`}
          >
            {numeroTicket}
          </span>
        ))}
      </div>
      <p className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-tinta/75">
        {LEYENDA.map(([estado, texto]) => (
          <span key={estado} className="flex items-center gap-1.5">
            <i className={`size-2.5 rounded-full ${COLORES[estado]}`} />
            <strong className="tabular-nums">{cuantos(estado)}</strong> {texto}
          </span>
        ))}
        {ocultos > 0 && <span>Se muestran los primeros {MAX_CASILLAS}.</span>}
      </p>
    </div>
  );
}
