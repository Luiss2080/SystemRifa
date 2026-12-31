import { Clock, Maximize2 } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs, tiempoRestante } from '../../utils/format.js';

const ACENTOS = ['acento-petroleo', 'acento-verde', 'acento-ambar'];

/** Premio en su pedestal. La versión grande ocupa cuatro lugares de la vitrina. */
export function TarjetaPremio({ premio, turno, grande, onAbrir }) {
  const { nombre, valor, rifa } = premio;
  const Dibujo = dibujoPremio(nombre);
  return (
    <button
      type="button"
      onClick={onAbrir}
      className={`inclina foco brillo group flex flex-col overflow-hidden rounded-3xl bg-white text-center shadow-lg shadow-tinta/10 hover:shadow-2xl ${ACENTOS[turno % 3]} ${grande ? 'col-span-2 row-span-2' : ''}`}
    >
      <span
        className={`relative flex w-full flex-1 items-center justify-center overflow-hidden bg-(--acento) text-(--sobre-acento) ${grande ? 'min-h-56' : 'min-h-32'}`}
      >
        <span
          className="absolute -bottom-10 h-20 w-3/4 rounded-[50%] bg-white/30 blur-md"
          aria-hidden="true"
        />
        <Dibujo
          className={`drop-shadow-xl transition duration-500 group-hover:-translate-y-2 group-hover:scale-110 group-hover:-rotate-6 ${grande ? 'size-36 animate-flotar sm:size-44' : 'size-16 sm:size-20'}`}
          strokeWidth={1.2}
          aria-hidden="true"
        />
        <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-extrabold text-tinta">
          <Clock className="size-3" aria-hidden="true" /> {tiempoRestante(rifa.fechaFin)}
        </span>
        <Maximize2
          className="absolute top-4 right-4 size-4 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100"
          aria-hidden="true"
        />
      </span>
      <span className={`block w-full ${grande ? 'p-5' : 'p-3.5'}`}>
        <strong
          className={`line-clamp-2 font-titulo leading-tight font-extrabold ${grande ? 'text-xl sm:text-3xl' : 'min-h-10 text-sm sm:text-base'}`}
        >
          {nombre}
        </strong>
        <span className="mt-1.5 flex flex-wrap items-baseline justify-center gap-x-3 text-xs text-tinta/70">
          <span className="text-sm font-extrabold text-(--acento-texto)">{formatearBs(valor)}</span>
          Número: {formatearBs(rifa.precioTicket)}
        </span>
      </span>
    </button>
  );
}
