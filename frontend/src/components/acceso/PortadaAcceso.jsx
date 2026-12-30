import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ShieldCheck, Trophy } from 'lucide-react';
import { fotoCausa, FOTOS } from '../../datos/fotos.js';
import { useAjustes } from '../../hooks/useAjustes.js';
import { Boli } from '../asistente/Boli.jsx';
import { Bolillo, Chispas, Franja } from '../ui/Adornos.jsx';
import { BrandLogo } from '../ui/BrandLogo.jsx';
import { BoletoProximo } from './BoletoProximo.jsx';
import { RedesAcceso } from './RedesAcceso.jsx';

const GALERIA = [FOTOS.sorteo, fotoCausa('animales'), FOTOS.voluntarios];
const CAMBIO_MS = 7000;

const TEXTOS = {
  '/login': {
    titulo: 'Qué bueno',
    resalte: 'verte otra vez',
    texto: 'Mira tus números, tus pagos y los sorteos en los que participas.',
  },
  '/registro': {
    titulo: 'Tu número puede',
    resalte: 'cambiar una historia',
    texto: 'Crea tu cuenta gratis y participa por premios mientras apoyas una causa.',
  },
};

const VENTAJAS = [
  [Clock, 'Reserva por 15 minutos', 'Tus números quedan bloqueados mientras pagas.'],
  [ShieldCheck, 'Datos protegidos', 'En público solo se ve tu alias.'],
  [Trophy, 'Resultados a la vista', 'Cada sorteo queda publicado.'],
];

/** Bolillos que flotan sobre la foto: [número, color, posición y demora]. */
const BOLILLOS = [
  [7, 'ambar', 'top-[9%] left-[6%]'],
  [24, 'petroleo', 'top-[14%] right-[7%] size-14 [animation-delay:-2s]'],
  [15, 'verde', 'bottom-[7%] left-[7%] size-11 [animation-delay:-4s]'],
  [42, 'ambar', 'right-[7%] bottom-[11%] size-11 [animation-delay:-5.5s]'],
];

/** Lado visual del acceso: fotos que se funden, Boli, la próxima rifa y las ventajas. */
export function PortadaAcceso({ ruta }) {
  const { contacto } = useAjustes();
  const { titulo, resalte, texto } = TEXTOS[ruta];
  const [foto, setFoto] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const reloj = setInterval(() => {
      if (!document.hidden) setFoto((f) => (f + 1) % GALERIA.length);
    }, CAMBIO_MS);
    return () => clearInterval(reloj);
  }, []);

  return (
    <aside className="noche relative isolate flex flex-col items-center justify-between gap-3 overflow-hidden px-8 py-6 text-center max-lg:hidden lg:col-span-7">
      {GALERIA.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          className={`absolute inset-0 -z-20 size-full animate-respirar object-cover transition-opacity duration-[1600ms] ${i === foto ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      <span
        className="absolute inset-0 -z-10 bg-linear-to-br from-tinta/85 via-tinta/55 to-petroleo-oscuro/70"
        aria-hidden="true"
      />
      <Chispas />
      <Franja className="absolute inset-x-0 top-0" />
      {BOLILLOS.map(([numero, color, lugar]) => (
        <Bolillo
          key={numero}
          numero={numero}
          color={color}
          className={`absolute animate-flotar ${lugar}`}
        />
      ))}

      <Link to="/" aria-label="Rifas Solidarias, inicio">
        <BrandLogo dark size="lg" />
      </Link>

      <div className="flex w-full max-w-3xl flex-col items-center">
        <Boli className="size-20 animate-flotar drop-shadow-2xl [@media(min-height:850px)]:size-28" saluda />
        <div key={ruta} className="mt-2">
          <h1 className="font-titulo text-3xl leading-tight font-extrabold uppercase xl:text-[2.6rem]">
            <span className="block animate-linea">{titulo}</span>
            <span className="block animate-linea text-ambar [animation-delay:120ms]">
              {resalte}
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-lg animate-aparecer text-balance text-white/85">
            {texto}
          </p>
        </div>
        <ul className="escalonado mt-4 grid w-full grid-cols-3 gap-3">
          {VENTAJAS.map(([Icono, nombre, detalle]) => (
            <li
              key={nombre}
              className="group flex flex-col items-center rounded-2xl border border-white/20 bg-tinta/55 p-3 backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:border-ambar hover:bg-tinta/75"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-ambar text-tinta transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <Icono className="size-5" aria-hidden="true" />
              </span>
              <strong className="mt-2.5 text-sm font-extrabold text-balance">{nombre}</strong>
              <span className="mt-0.5 text-xs text-balance text-white/80">{detalle}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 w-full">
          <BoletoProximo />
        </div>
        <div className="mt-1.5 flex justify-center gap-1">
          {GALERIA.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setFoto(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === foto}
              className="group p-2"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-500 ${i === foto ? 'w-9 bg-ambar' : 'w-3 bg-white/45 group-hover:bg-white/75'}`}
              />
            </button>
          ))}
        </div>
      </div>

      <footer className="flex w-full max-w-3xl flex-col items-center gap-2.5 border-t border-white/20 pt-3.5">
        <RedesAcceso claro />
        <p className="text-xs text-white/75">Rifas Solidarias, {contacto.ciudad}</p>
      </footer>
    </aside>
  );
}
