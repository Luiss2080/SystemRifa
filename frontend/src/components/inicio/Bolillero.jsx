import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Dices } from 'lucide-react';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';

/** Bolillos dentro de la esfera: [número, color, x %, y %, demora]. */
const BOLILLOS = [
  [7, 'ambar', 26, 58, 0],
  [15, 'verde', 44, 66, 0.4],
  [77, 'petroleo', 62, 60, 0.9],
  [42, 'verde', 34, 40, 1.3],
  [9, 'ambar', 54, 44, 0.6],
  [31, 'petroleo', 45, 24, 1.7],
  [68, 'ambar', 70, 38, 1.1],
  [23, 'verde', 18, 40, 1.9],
];

const GIRO_MS = 1500;

/** Juego de la portada: gira la esfera y saca un número de la suerte para una rifa abierta. */
export function Bolillero({ rifas = [] }) {
  const [girando, setGirando] = useState(false);
  const [suerte, setSuerte] = useState(null);
  const espera = useRef(0);

  useEffect(() => () => clearTimeout(espera.current), []);

  function girar() {
    setGirando(true);
    setSuerte(null);
    espera.current = setTimeout(() => {
      const rifa = rifas[Math.floor(Math.random() * rifas.length)];
      const tope = Math.min(rifa?.cantidadTickets ?? 99, 99);
      setSuerte({ numero: 1 + Math.floor(Math.random() * tope), rifa });
      setGirando(false);
    }, GIRO_MS);
  }

  return (
    <div className="relative mx-auto w-full max-w-md animate-aparecer [animation-delay:300ms]">
      <div className="relative mx-auto aspect-square w-[82%]">
        <span
          className="absolute inset-0 animate-girar rounded-full border-4 border-dashed border-ambar/70"
          style={{ animationDuration: girando ? '1.2s' : '16s' }}
        />
        <div className="absolute inset-5 overflow-hidden rounded-full border-4 border-white/35 bg-radial-[at_30%_25%] from-white/35 via-white/10 to-petroleo/50 shadow-2xl shadow-black/40 backdrop-blur-sm">
          {BOLILLOS.map(([numero, color, x, y, demora]) => (
            <span
              key={numero}
              className="absolute animate-bolillo"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                animationDelay: `-${demora}s`,
                animationDuration: girando ? '0.45s' : `${2.6 + demora}s`,
              }}
            >
              <Bolillo numero={numero} color={color} className="size-13 sm:size-15" />
            </span>
          ))}
          <span className="absolute top-6 left-10 h-16 w-8 rotate-[35deg] rounded-full bg-white/40 blur-md" />
          {suerte && (
            <span className="absolute inset-0 flex items-center justify-center bg-tinta/55 backdrop-blur-xs">
              <span key={suerte.numero} className="animate-brotar">
                <Bolillo numero={suerte.numero} color="ambar" className="size-36 text-5xl" />
              </span>
            </span>
          )}
        </div>
      </div>

      <div className="relative z-10 mx-auto -mt-8 rounded-3xl border border-white/20 bg-tinta/80 p-4 text-center shadow-2xl backdrop-blur-md">
        <p className="min-h-10 text-sm font-semibold text-white/90" aria-live="polite">
          {girando && 'Mezclando los bolillos…'}
          {!girando && !suerte && '¿Cuál es tu número de la suerte? Gira la esfera y descúbrelo.'}
          {suerte &&
            (suerte.rifa ? (
              <>
                El <strong className="text-ambar">{suerte.numero}</strong> te espera en «
                {suerte.rifa.nombre}».
              </>
            ) : (
              <>
                Tu número es el <strong className="text-ambar">{suerte.numero}</strong>. Guárdalo
                para la próxima rifa.
              </>
            ))}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button onClick={girar} loading={girando} size="sm">
            {!girando && <Dices />} {suerte ? 'Girar otra vez' : 'Girar la esfera'}
          </Button>
          {suerte?.rifa && (
            <Link
              to={`/rifas/${suerte.rifa.rifaId}`}
              className="flex h-9 animate-aparecer items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-tinta transition hover:-translate-y-0.5"
            >
              Ir a la rifa <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
