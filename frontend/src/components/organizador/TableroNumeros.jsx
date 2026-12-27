import { useMemo, useState } from 'react';
import { Grid3x3, Search } from 'lucide-react';
import { PanelCard } from '../panel/PanelKit.jsx';
import { estiloCampo } from '../ui/Campo.jsx';
import { ErrorState, Spinner } from '../ui/Feedback.jsx';
import { PaginationCard } from '../ui/Paginacion.jsx';
import { NumeroModal } from './NumeroModal.jsx';

const POR_PAGINA = 100;

const ESTADOS = [
  ['', 'Todos', 'bg-white border-tinta/20'],
  ['DISPONIBLE', 'Libres', 'bg-white border-tinta/20 hover:border-petroleo'],
  ['RESERVADO', 'Reservados', 'bg-ambar border-ambar'],
  ['VENDIDO', 'Vendidos', 'bg-verde border-verde'],
  ['ANULADO', 'Anulados', 'bg-tinta/10 border-tinta/10 text-tinta/60 line-through'],
];
const CLASE = Object.fromEntries(ESTADOS.map(([estado, , clase]) => [estado, clase]));
const NOMBRE = Object.fromEntries(ESTADOS.map(([estado, nombre]) => [estado, nombre]));

/** Todos los números de la rifa por color; al tocar uno se ve su estado. */
export function TableroNumeros({ rifa, consulta, puedeAnular }) {
  const [estado, setEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [elegido, setElegido] = useState(null);

  const numeros = useMemo(
    () =>
      (consulta.data?.items ?? [])
        .filter((t) => !estado || t.estado === estado)
        .filter((t) => !busqueda || String(t.numeroTicket).includes(busqueda))
        .sort((a, b) => a.numeroTicket - b.numeroTicket),
    [consulta.data, estado, busqueda]
  );
  const paginas = Math.max(1, Math.ceil(numeros.length / POR_PAGINA));
  const actual = Math.min(pagina, paginas);
  const desde = (actual - 1) * POR_PAGINA;
  const visibles = numeros.slice(desde, desde + POR_PAGINA);

  if (consulta.isError) return <ErrorState onRetry={consulta.refetch} />;

  return (
    <PanelCard
      icon={Grid3x3}
      title="Tablero de números"
      subtitle="Toca un número para ver su estado"
      accent="petroleo"
      actions={
        <label className="relative w-40">
          <span className="sr-only">Buscar un número</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-tinta/50"
            aria-hidden="true"
          />
          <input
            type="search"
            inputMode="numeric"
            placeholder="Buscar número"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value.replace(/\D/g, ''))}
            className={`h-9 pr-2 pl-9 ${estiloCampo()}`}
          />
        </label>
      }
    >
      <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {ESTADOS.map(([id, nombre, clase]) => (
          <button
            key={id}
            type="button"
            aria-pressed={estado === id}
            onClick={() => {
              setEstado(id);
              setPagina(1);
            }}
            className="flex items-center gap-2 rounded-full border border-tinta/15 px-3 py-1.5 text-xs font-bold transition hover:-translate-y-0.5 hover:border-(--acento) aria-pressed:border-(--acento) aria-pressed:bg-(--acento) aria-pressed:text-(--sobre-acento)"
          >
            {id && <span className={`size-3 rounded-sm border ${clase}`} aria-hidden="true" />}
            {nombre}
            <span className="tabular-nums opacity-80">
              {id ? (rifa.conteos[id] ?? 0) : rifa.cantidadTickets}
            </span>
          </button>
        ))}
      </div>

      {consulta.isPending && <Spinner className="mx-auto my-10" />}
      {consulta.isSuccess && numeros.length === 0 && (
        <p className="py-10 text-center text-sm text-tinta/70">No hay números con este filtro.</p>
      )}
      <div className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(2.9rem,1fr))] gap-1.5">
        {visibles.map((ticket) => (
          <button
            key={ticket.numeroTicket}
            type="button"
            onClick={() => setElegido(ticket)}
            aria-label={`Número ${ticket.numeroTicket}, ${NOMBRE[ticket.estado]?.toLowerCase()}`}
            className={`h-10 rounded-lg border text-sm font-extrabold tabular-nums transition hover:-translate-y-0.5 hover:scale-105 hover:shadow-lg ${CLASE[ticket.estado]}`}
          >
            {ticket.numeroTicket}
          </button>
        ))}
      </div>
      {paginas > 1 && (
        <PaginationCard
          className="-mx-4 mt-4 -mb-4"
          page={actual}
          totalPages={paginas}
          total={numeros.length}
          showingFrom={desde + 1}
          showingTo={desde + visibles.length}
          onPageChange={setPagina}
          itemLabel="números"
        />
      )}
      {elegido && (
        <NumeroModal
          rifaId={rifa.rifaId}
          ticket={elegido}
          puedeAnular={puedeAnular}
          onClose={() => setElegido(null)}
        />
      )}
    </PanelCard>
  );
}
