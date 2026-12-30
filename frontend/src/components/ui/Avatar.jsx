const COLORES = ['bg-verde text-tinta', 'bg-ambar text-tinta', 'bg-petroleo text-white'];
const TAMANOS = { sm: 'size-8 text-[11px]', md: 'size-9 text-xs', lg: 'size-14 text-lg' };

/** Iniciales de una persona, siempre con el mismo color para el mismo nombre. */
export function Avatar({ nombre = '?', size = 'md', className = '' }) {
  const iniciales = nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  const suma = [...nombre].reduce((n, letra) => n + letra.codePointAt(0), 0);
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-xl font-extrabold ${COLORES[suma % 3]} ${TAMANOS[size]} ${className}`}
    >
      {iniciales || '?'}
    </span>
  );
}
