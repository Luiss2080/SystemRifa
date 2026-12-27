import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Gem } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs } from '../../utils/format.js';
import { Chispas } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const ACENTOS = ['acento-ambar', 'acento-verde', 'acento-petroleo'];
const PASO_MS = 3800;
const A_LOS_LADOS = 2;

/** Premios en un carrusel circular con perspectiva: el del centro se ve de frente. */
export function Vitrina3D({ premios }) {
  const [centro, setCentro] = useState(0);
  const [quieto, setQuieto] = useState(false);
  const total = premios.length;
  const mover = (paso) => setCentro((c) => (c + paso + total) % total);

  useEffect(() => {
    if (quieto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const id = setInterval(() => setCentro((c) => (c + 1) % total), PASO_MS);
    return () => clearInterval(id);
  }, [quieto, total]);

  /** Distancia más corta al centro, dando la vuelta. */
  function distancia(i) {
    const d = (i - centro + total) % total;
    return d > total / 2 ? d - total : d;
  }

  return (
    <section
      className="noche seccion relative isolate overflow-hidden"
      onMouseEnter={() => setQuieto(true)}
      onMouseLeave={() => setQuieto(false)}
      onFocus={() => setQuieto(true)}
      onBlur={() => setQuieto(false)}
    >
      <Chispas />
      <Titulo oscuro etiqueta="Vitrina" icon={Gem} titulo="Gira la vitrina de" resalte="premios" />
      <div
        role="group"
        aria-label="Premios"
        className="relative mx-auto mt-6 h-80 max-w-5xl perspective-distant"
      >
        {premios.map((premio, i) => {
          const d = distancia(i);
          const lejos = Math.abs(d);
          const Dibujo = dibujoPremio(premio.nombre);
          return (
            <Link
              key={premio.premioId}
              to={`/rifas/${premio.rifa.rifaId}`}
              tabIndex={d ? -1 : undefined}
              aria-hidden={d !== 0}
              onClick={(e) => {
                if (!d) return;
                e.preventDefault();
                setCentro(i);
              }}
              style={{
                transform: `translateX(calc(-50% + ${d * 72}%)) translateZ(${-lejos * 150}px) rotateY(${d * -32}deg)`,
                opacity: lejos > A_LOS_LADOS ? 0 : 1 - lejos * 0.2,
                zIndex: 10 - lejos,
              }}
              className={`absolute top-0 left-1/2 flex h-full w-60 flex-col items-center justify-between overflow-hidden rounded-3xl bg-(--acento) p-5 text-center text-(--sobre-acento) shadow-2xl shadow-black/40 transition duration-700 ease-out sm:w-72 ${ACENTOS[i % 3]} ${lejos > A_LOS_LADOS ? 'pointer-events-none' : ''}`}
            >
              <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-tinta">
                Valor {formatearBs(premio.valor)}
              </span>
              <Dibujo
                className={`size-28 drop-shadow-xl ${d ? '' : 'animate-flotar'}`}
                strokeWidth={1.2}
                aria-hidden="true"
              />
              <span>
                <strong className="line-clamp-2 font-titulo text-xl leading-tight font-extrabold">
                  {premio.nombre}
                </strong>
                <span className="mt-1 block text-xs font-semibold">
                  {formatearBs(premio.rifa.precioTicket)} cada número
                </span>
              </span>
            </Link>
          );
        })}
      </div>
      <div className="mt-6 flex items-center justify-center gap-3">
        <Flecha icon={ChevronLeft} nombre="Premio anterior" onClick={() => mover(-1)} />
        <Button to="/premios">
          Ver todos los premios <ArrowRight />
        </Button>
        <Flecha icon={ChevronRight} nombre="Premio siguiente" onClick={() => mover(1)} />
      </div>
    </section>
  );
}

function Flecha({ icon: Icono, nombre, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={nombre}
      className="flex size-11 items-center justify-center rounded-full border border-white/30 bg-white/10 transition hover:scale-110 hover:bg-ambar hover:text-tinta"
    >
      <Icono className="size-5" />
    </button>
  );
}
