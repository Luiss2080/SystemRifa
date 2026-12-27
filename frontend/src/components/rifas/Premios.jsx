import { Gift } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs } from '../../utils/format.js';
import { Titulo } from '../ui/Titulo.jsx';

const ACENTOS = ['acento-ambar', 'acento-verde', 'acento-petroleo'];
const COLUMNAS = { 1: 'max-w-md', 2: 'sm:grid-cols-2 max-w-4xl' };

/** Premios de una rifa, del principal en adelante. */
export function Premios({ premios }) {
  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="Premios" icon={Gift} titulo="Esto es lo que" resalte="puedes ganar" />
      <ol
        className={`revelar mx-auto mt-7 grid gap-4 ${COLUMNAS[premios.length] || 'sm:grid-cols-2 lg:grid-cols-3'}`}
      >
        {premios.map(({ premioId, nombre, descripcion, valor }, i) => {
          const Dibujo = dibujoPremio(nombre);
          return (
            <li
              key={premioId}
              className={`inclina brillo group flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg shadow-tinta/10 hover:-translate-y-1.5 hover:shadow-2xl ${ACENTOS[i % 3]}`}
            >
              <div className="relative flex h-32 items-center justify-center bg-(--acento) text-(--sobre-acento)">
                <Dibujo
                  className="size-20 transition duration-500 group-hover:scale-110 group-hover:-rotate-6"
                  strokeWidth={1.3}
                  aria-hidden="true"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-tinta">
                  {i + 1}.º premio
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-titulo text-lg leading-tight font-extrabold">{nombre}</h3>
                <p className="mt-1 text-sm text-tinta/75">{descripcion}</p>
                {valor && (
                  <p className="mt-auto pt-3 text-sm font-extrabold text-(--acento-texto)">
                    Valor referencial: {formatearBs(valor)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
