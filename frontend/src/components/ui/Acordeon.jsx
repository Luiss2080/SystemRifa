import { useState } from 'react';
import { CircleHelp, Plus } from 'lucide-react';

/** Lista de preguntas que se despliegan de una en una. */
export function Acordeon({ items, abierta = 0 }) {
  const [actual, setActual] = useState(abierta);
  return (
    <div className="space-y-2.5">
      {items.map(({ pregunta, respuesta }, i) => {
        const activa = i === actual;
        return (
          <div
            key={pregunta}
            className={`overflow-hidden rounded-2xl border bg-white transition duration-300 ${activa ? 'border-(--acento) shadow-xl shadow-tinta/10' : 'border-tinta/10 shadow-sm hover:border-(--acento)/60'}`}
          >
            <h3>
              <button
                type="button"
                aria-expanded={activa}
                onClick={() => setActual(activa ? -1 : i)}
                className="flex w-full items-center gap-3 p-3.5 text-center font-extrabold"
              >
                <CircleHelp className="size-5 shrink-0 text-(--acento-texto)" aria-hidden="true" />
                <span className="flex-1">{pregunta}</span>
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full bg-(--acento) text-(--sobre-acento) transition duration-300 ${activa ? 'rotate-45' : ''}`}
                >
                  <Plus className="size-4" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <div
              className={`grid transition-[grid-template-rows] duration-300 ${activa ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <p className="overflow-hidden px-5 text-center text-sm text-tinta/75" inert={!activa}>
                <span className="block pb-4">{respuesta}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
