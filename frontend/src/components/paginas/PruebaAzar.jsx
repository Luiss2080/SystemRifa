import { useState } from 'react';
import { Dices, RotateCcw, Scale } from 'lucide-react';
import { azar } from '../../utils/azar.js';
import { formatearEntero } from '../../utils/format.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const NUMEROS = 12;
const VACIO = Array(NUMEROS).fill(0);
const INICIALES = 60;

/** Suma `cuantos` sorteos a la cuenta y devuelve también el último número que salió. */
function sumarSorteos(veces, cuantos) {
  const nuevas = [...veces];
  let salio = 0;
  for (let i = 0; i < cuantos; i += 1) {
    salio = azar(NUMEROS);
    nuevas[salio] += 1;
  }
  return { veces: nuevas, ultimo: salio + 1 };
}

/** Repite sorteos de prueba y cuenta cuántas veces sale cada número: con muchos, las barras se igualan. */
export function PruebaAzar() {
  const [{ veces, ultimo }, setCuenta] = useState(() => sumarSorteos(VACIO, INICIALES));
  const total = veces.reduce((suma, n) => suma + n, 0);
  const mayor = Math.max(1, ...veces);

  const sortear = (cuantos) => setCuenta((c) => sumarSorteos(c.veces, cuantos));

  return (
    <section className="noche seccion relative isolate overflow-hidden">
      <Titulo
        oscuro
        etiqueta="Demostración"
        icon={Scale}
        titulo="Ningún número"
        resalte="tiene favoritos"
        texto="Haz muchos sorteos de prueba con doce números. Mientras más repites, más se igualan las barras."
      />
      <div className="revelar mt-7 grid gap-5 rounded-3xl border border-white/20 bg-white/8 p-5 backdrop-blur-sm sm:p-7 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center justify-center gap-4 lg:w-60">
          <span key={`${ultimo}-${total}`} className="animate-brotar">
            <Bolillo numero={ultimo ?? '?'} color="ambar" className="size-32 text-5xl" />
          </span>
          <p className="text-sm text-white/85" aria-live="polite">
            <strong className="text-lg text-ambar tabular-nums">{formatearEntero(total)}</strong>{' '}
            sorteos de prueba
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="sm" onClick={() => sortear(1)}>
              <Dices /> Sortear
            </Button>
            <Button size="sm" variant="claro" onClick={() => sortear(1000)}>
              Mil de una vez
            </Button>
            <Button
              size="sm"
              variant="vidrio"
              disabled={!total}
              aria-label="Empezar de nuevo"
              onClick={() => setCuenta({ veces: VACIO, ultimo: null })}
            >
              <RotateCcw />
            </Button>
          </div>
        </div>
        <ul className="flex h-64 items-end gap-1.5 rounded-2xl bg-white p-3 sm:gap-2.5 sm:p-4">
          {veces.map((n, i) => (
            <li key={i} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end text-tinta">
              <span className="text-[11px] font-bold text-tinta/75 tabular-nums">{n}</span>
              <span
                className={`w-full rounded-t transition-[height] duration-500 ${i + 1 === ultimo ? 'bg-ambar' : 'bg-petroleo'}`}
                style={{ height: `${Math.max(2, (n / mayor) * 78)}%` }}
              />
              <strong className="mt-1 text-sm font-extrabold tabular-nums">{i + 1}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
