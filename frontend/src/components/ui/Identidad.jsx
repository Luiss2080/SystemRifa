import { Avatar } from './Avatar.jsx';

const ANCHOS = { sm: 'w-44', md: 'w-56', lg: 'w-68' };

/**
 * Primer dato de una fila: avatar o icono, nombre y una línea de apoyo.
 * El bloque tiene ancho fijo y va centrado, así los iconos quedan en la misma vertical.
 */
export function Identidad({ persona, icono: Icono, titulo, apoyo, acento = '', ancho = 'md' }) {
  return (
    <span className={`mx-auto flex items-center gap-3 text-left ${ANCHOS[ancho]} ${acento}`}>
      {persona ? (
        <Avatar nombre={persona} />
      ) : (
        Icono && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento)">
            <Icono className="size-4" aria-hidden="true" />
          </span>
        )
      )}
      <span className="min-w-0">
        <strong className="block leading-tight font-extrabold">{titulo ?? persona}</strong>
        {apoyo && <span className="block text-xs text-tinta/70 wrap-anywhere">{apoyo}</span>}
      </span>
    </span>
  );
}
