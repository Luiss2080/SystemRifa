import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Fila que se desliza con el dedo, la rueda o los botones. */
export function Carrusel({ etiqueta, children, ancho = 'min-w-[min(20rem,85vw)] lg:min-w-[calc((100%-2rem)/3)]' }) {
  const fila = useRef(null);
  const mover = (paso) => {
    const nodo = fila.current;
    const tope = nodo.scrollWidth - nodo.clientWidth;
    const destino = nodo.scrollLeft + paso * nodo.clientWidth * 0.8;
    const vuelta = paso > 0 && nodo.scrollLeft >= tope - 8 ? 0 : destino;
    nodo.scrollTo({ left: vuelta, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <ul
        ref={fila}
        aria-label={etiqueta}
        tabIndex={0}
        className="-mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pt-2 pb-6 [scrollbar-width:none]"
      >
        {children.map((hijo) => (
          <li key={hijo.key} className={`flex snap-start *:w-full ${ancho}`}>
            {hijo}
          </li>
        ))}
      </ul>
      <div className="flex justify-center gap-2">
        {[
          [-1, ChevronLeft, 'Anterior'],
          [1, ChevronRight, 'Siguiente'],
        ].map(([paso, Icono, nombre]) => (
          <button
            key={nombre}
            type="button"
            onClick={() => mover(paso)}
            aria-label={nombre}
            className="flex size-10 items-center justify-center rounded-full bg-(--acento) text-(--sobre-acento) shadow-lg shadow-tinta/15 transition hover:scale-110"
          >
            <Icono className="size-5" />
          </button>
        ))}
      </div>
    </div>
  );
}
