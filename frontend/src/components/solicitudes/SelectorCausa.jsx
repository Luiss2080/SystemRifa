import { Check, HandHeart } from 'lucide-react';
import { temaCausa } from '../../datos/causas.js';

/** Causas como tarjetas para elegir una; la primera opción deja la rifa sin causa. */
export function SelectorCausa({ causas, valor, onChange }) {
  const opciones = [
    { id: '', nombre: 'Sin causa asignada', icono: HandHeart, acento: 'acento-petroleo' },
    ...causas.map((causa) => ({
      ...temaCausa(causa),
      id: String(causa.causaId),
      nombre: causa.nombre,
    })),
  ];
  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-bold text-tinta/85">Causa que apoya</legend>
      <div className="escalonado grid max-h-64 gap-2 overflow-y-auto p-0.5 sm:grid-cols-2">
        {opciones.map(({ id, nombre, icono: Icono, acento }) => (
          <label
            key={id}
            className={`group relative flex cursor-pointer items-center gap-2.5 rounded-xl border border-tinta/15 bg-white p-2 text-sm font-bold transition hover:-translate-y-0.5 hover:border-(--acento) has-checked:border-(--acento) has-checked:bg-(--acento)/15 has-focus-visible:ring-4 has-focus-visible:ring-(--acento)/25 ${acento}`}
          >
            <input
              type="radio"
              name="causa"
              className="sr-only"
              checked={valor === id}
              onChange={() => onChange(id)}
            />
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--acento) text-(--sobre-acento) transition group-hover:-rotate-6">
              <Icono className="size-4.5" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">{nombre}</span>
            {valor === id && (
              <Check
                className="size-4 shrink-0 animate-brotar text-(--acento-texto)"
                aria-hidden="true"
              />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
