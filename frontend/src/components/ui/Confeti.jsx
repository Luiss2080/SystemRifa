const COLORES = ['bg-verde', 'bg-ambar', 'bg-petroleo', 'bg-white'];

/** Lugar, viento, giro y demora fijos por pieza, para que el dibujo no cambie entre renders. */
const PIEZAS = Array.from({ length: 42 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  '--viento': `${((i * 53) % 160) - 80}px`,
  '--giro': `${360 + ((i * 97) % 720)}deg`,
  animationDelay: `${((i * 29) % 60) / 100}s`,
  width: 6 + ((i * 7) % 7),
  height: 9 + ((i * 11) % 9),
}));

/**
 * Lluvia de papelitos dentro del contenedor más cercano con `relative`.
 * Cambia su `key` para repetirla. No aparece si se pidió menos movimiento.
 */
export function Confeti({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-20 overflow-hidden motion-reduce:hidden ${className}`}
    >
      {PIEZAS.map((estilo, i) => (
        <span
          key={estilo.left + estilo.animationDelay}
          className={`absolute -top-5 animate-confeti ${COLORES[i % 4]} ${i % 3 ? 'rounded-xs' : 'rounded-full'}`}
          style={estilo}
        />
      ))}
    </span>
  );
}
