import { Bolillo } from '../ui/Adornos.jsx';
import { COLORES_BOLILLO } from './claves.js';

/** Lugar de cada bolillo dentro de la esfera: [x %, y %]. */
const LUGARES = [
  [24, 54],
  [42, 64],
  [60, 56],
  [32, 34],
  [52, 40],
  [44, 18],
  [66, 34],
  [14, 36],
];

/** Esfera que gira con los números que participan. */
export function EsferaSorteo({ numeros }) {
  return (
    <div className="relative mx-auto size-56" aria-hidden="true">
      <span className="absolute inset-0 animate-girar rounded-full border-4 border-dashed border-ambar/80 [animation-duration:1.4s]" />
      <div className="absolute inset-3 overflow-hidden rounded-full border-4 border-white/35 bg-radial-[at_30%_25%] from-white/35 via-white/10 to-petroleo/50">
        {LUGARES.map(([x, y], i) => (
          <span
            key={x}
            className="absolute animate-bolillo"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              animationDelay: `-${i * 0.13}s`,
              animationDuration: '0.5s',
            }}
          >
            <Bolillo numero={numeros[i % numeros.length] ?? '?'} color={COLORES_BOLILLO[i % 3]} />
          </span>
        ))}
      </div>
    </div>
  );
}
