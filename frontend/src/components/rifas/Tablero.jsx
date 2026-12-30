import { useState } from 'react';
import { Dices, RefreshCw, Search, SearchX, Ticket } from 'lucide-react';
import { estiloCampo } from '../ui/Campo.jsx';
import { EmptyState } from '../ui/Feedback.jsx';

const POR_BLOQUE = 100;

const ESTILOS = {
  ELEGIDO: 'z-10 scale-105 bg-ambar text-tinta shadow-lg ring-3 ring-ambar/40',
  DISPONIBLE:
    'bg-white text-verde-oscuro ring-1 ring-verde/60 hover:z-10 hover:-translate-y-1 hover:scale-110 hover:bg-verde hover:text-tinta hover:shadow-lg',
  RESERVADO:
    'cursor-not-allowed bg-ambar/25 bg-[repeating-linear-gradient(135deg,transparent_0_5px,rgb(245_158_11/0.25)_5px_9px)] text-ambar-oscuro',
  VENDIDO: 'cursor-not-allowed bg-petroleo text-white/85',
  ANULADO: 'cursor-not-allowed bg-tinta/10 text-tinta/45 line-through',
};

const LEYENDA = [
  ['DISPONIBLE', 'Libre'],
  ['ELEGIDO', 'Elegido por ti'],
  ['RESERVADO', 'Reservado'],
  ['VENDIDO', 'Vendido'],
];

const VISTAS = [
  ['todos', 'Todos'],
  ['libres', 'Solo libres'],
  ['elegidos', 'Mis elegidos'],
];

const PASTILLA =
  'h-9 rounded-full px-3.5 text-xs font-bold whitespace-nowrap transition hover:text-(--acento-texto) aria-pressed:bg-(--acento) aria-pressed:text-(--sobre-acento) aria-pressed:shadow-md';

/** Todos los números de la rifa, por bloques de cien. */
export function Tablero({ tickets, seleccion, abierta, onActualizar, actualizando }) {
  const { elegidos, alternar, alAzar, puedeSumar } = seleccion;
  const [vista, setVista] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [bloque, setBloque] = useState(0);
  const bloques = Math.ceil(tickets.length / POR_BLOQUE);

  const filtrados = tickets.filter(
    ({ numeroTicket, estado }) =>
      String(numeroTicket).includes(busqueda) &&
      (vista !== 'libres' || estado === 'DISPONIBLE') &&
      (vista !== 'elegidos' || elegidos.includes(numeroTicket))
  );
  const conBloques = vista === 'todos' && !busqueda && bloques > 1;
  const inicio = conBloques ? bloque * POR_BLOQUE : 0;
  const visibles = filtrados.slice(inicio, inicio + POR_BLOQUE);

  return (
    <div className="overflow-hidden rounded-3xl border border-tinta/10 bg-white shadow-xl shadow-tinta/10">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-(--acento) px-4 py-3 text-(--sobre-acento) sm:px-5">
        <h2 className="flex items-center gap-2.5 font-titulo text-lg font-extrabold">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white text-(--acento-texto)">
            <Ticket className="size-5" aria-hidden="true" />
          </span>
          Elige tus números
        </h2>
        <div className="flex items-center gap-1.5">
          {abierta &&
            [1, 3, 5].map((n) => (
              <button
                key={n}
                type="button"
                disabled={!puedeSumar}
                onClick={() => alAzar(n)}
                aria-label={`Elegir ${n} al azar`}
                title={`Elegir ${n} al azar`}
                className="flex h-9 items-center gap-1 rounded-full bg-white px-3 text-xs font-extrabold text-tinta shadow-sm transition hover:-translate-y-0.5 hover:bg-tinta hover:text-white disabled:pointer-events-none disabled:opacity-50"
              >
                <Dices className="size-4" aria-hidden="true" /> {n}
              </button>
            ))}
          <button
            type="button"
            onClick={() => onActualizar()}
            aria-label="Actualizar el tablero"
            title="Actualizar el tablero"
            className="flex size-9 items-center justify-center rounded-full bg-tinta/10 transition hover:bg-tinta/25"
          >
            <RefreshCw className={`size-4 ${actualizando ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-tinta/10 bg-nube px-4 py-2.5 sm:px-5">
        <div className="flex rounded-full bg-white p-1 shadow-sm" role="group" aria-label="Qué números ver">
          {VISTAS.map(([id, texto]) => (
            <button
              key={id}
              type="button"
              aria-pressed={vista === id}
              onClick={() => setVista(id)}
              className={PASTILLA}
            >
              {texto}
              {id === 'elegidos' && elegidos.length > 0 && ` (${elegidos.length})`}
            </button>
          ))}
        </div>
        <label className="relative w-full sm:w-48">
          <span className="sr-only">Buscar un número</span>
          <Search
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-tinta/50"
            aria-hidden="true"
          />
          <input
            inputMode="numeric"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value.replace(/\D/g, ''))}
            placeholder="Tu número favorito"
            className={`h-10 pr-3 pl-9 ${estiloCampo()}`}
          />
        </label>
      </div>

      <div className="p-4 sm:p-5">
        {conBloques && (
          <div
            className="mb-4 flex gap-1.5 overflow-x-auto pb-1"
            role="group"
            aria-label="Bloque de números"
          >
            {Array.from({ length: bloques }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === bloque}
                onClick={() => setBloque(i)}
                className={`${PASTILLA} shrink-0 border border-tinta/15 tabular-nums`}
              >
                {i * POR_BLOQUE + 1}–{Math.min(tickets.length, (i + 1) * POR_BLOQUE)}
              </button>
            ))}
          </div>
        )}
        {visibles.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={
              vista === 'elegidos' && !busqueda
                ? 'Todavía no elegiste números'
                : 'Ningún número coincide'
            }
            description="Cambia la vista o borra la búsqueda para ver el tablero completo."
          />
        ) : (
          <div
            key={`${vista}-${bloque}`}
            className="grid animate-aparecer grid-cols-[repeat(auto-fill,minmax(2.9rem,1fr))] gap-1.5 sm:gap-2"
          >
            {visibles.map(({ numeroTicket: n, estado }) => {
              const elegido = elegidos.includes(n);
              return (
                <button
                  key={n}
                  type="button"
                  disabled={!abierta || estado !== 'DISPONIBLE'}
                  aria-pressed={elegido}
                  aria-label={`Número ${n}, ${elegido ? 'elegido' : estado.toLowerCase()}`}
                  onClick={() => alternar(n)}
                  className={`relative flex aspect-square items-center justify-center rounded-xl font-titulo text-sm font-extrabold tabular-nums transition duration-200 sm:text-base ${ESTILOS[elegido ? 'ELEGIDO' : estado]}`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        )}
        <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-dashed border-tinta/20 pt-3 text-xs font-semibold text-tinta/75">
          {LEYENDA.map(([estado, texto]) => (
            <li key={estado} className="flex items-center gap-2">
              <span className={`pointer-events-none size-4 rounded-md ${ESTILOS[estado]}`} />
              {texto}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
