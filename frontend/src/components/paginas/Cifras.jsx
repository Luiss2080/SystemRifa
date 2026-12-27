import { Contador } from '../ui/Contador.jsx';

const ACENTOS = ['acento-verde', 'acento-ambar', 'acento-petroleo'];
const COLUMNAS = { 3: 'sm:grid-cols-3', 4: 'grid-cols-2 lg:grid-cols-4' };

/** Cifras animadas en tarjetas, con los colores por turnos. `items` es `[{ icon, valor, texto }]`. */
export function Cifras({ items }) {
  return (
    <ul className={`grid gap-3 ${COLUMNAS[items.length]}`}>
      {items.map(({ icon: Icono, valor, texto }, i) => (
        <li
          key={texto}
          style={{ '--i': i }}
          className={`revelar group flex items-center gap-3 rounded-3xl bg-(--acento) p-4 text-(--sobre-acento) shadow-lg shadow-tinta/15 transition duration-300 hover:-translate-y-1 max-sm:flex-col max-sm:text-center ${ACENTOS[i % 3]}`}
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-(--acento-texto) transition duration-300 group-hover:-rotate-6">
            <Icono className="size-6" aria-hidden="true" />
          </span>
          <span>
            <Contador
              valor={valor}
              className="block font-titulo text-2xl leading-none font-extrabold sm:text-3xl"
            />
            <span className="mt-1 block text-xs font-bold sm:text-sm">{texto}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
