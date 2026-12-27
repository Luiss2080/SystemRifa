const COLORES = ['bg-verde', 'bg-ambar', 'bg-white'];

/** Posición, tamaño y desfase fijos: [x, y, lado, demora]. */
const PUNTOS = [
  [8, 18, 6, 0],
  [17, 72, 8, 1.4],
  [29, 34, 5, 2.6],
  [41, 86, 7, 0.8],
  [54, 12, 6, 3.1],
  [66, 62, 5, 1.9],
  [77, 26, 8, 0.4],
  [86, 80, 6, 2.2],
  [94, 44, 7, 3.5],
];

/** Puntos de luz decorativos para las zonas oscuras. */
export function Chispas() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {PUNTOS.map(([x, y, lado, demora], i) => (
        <span
          key={x}
          className={`absolute animate-destello rounded-full ${COLORES[i % 3]}`}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: lado * 1.5,
            height: lado * 1.5,
            animationDelay: `-${demora}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Línea con los tres colores del logo, para cerrar cabeceras y secciones. */
export function Franja({ className = '' }) {
  return (
    <span aria-hidden="true" className={`grid h-1.5 grid-cols-3 ${className}`}>
      <span className="origin-left animate-avance bg-verde [animation-duration:500ms]" />
      <span className="origin-left animate-avance bg-ambar [animation-delay:350ms] [animation-duration:500ms]" />
      <span className="origin-left animate-avance bg-petroleo [animation-delay:700ms] [animation-duration:500ms]" />
    </span>
  );
}

const BOLILLOS = {
  verde: 'from-emerald-300 to-emerald-600 text-white',
  ambar: 'from-amber-200 to-amber-500 text-tinta',
  petroleo: 'from-teal-400 to-teal-800 text-white',
};

/** Bolillo numerado de sorteo. */
export function Bolillo({ numero, color = 'verde', className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-12 items-center justify-center rounded-full bg-radial-[at_32%_28%] font-titulo font-extrabold tabular-nums shadow-lg shadow-tinta/30 ${BOLILLOS[color]} ${className}`}
    >
      <span className="flex size-[62%] items-center justify-center rounded-full bg-white text-[0.8em] text-tinta shadow-inner">
        {numero}
      </span>
    </span>
  );
}
