import { ArrowRight, HeartHandshake, Shuffle, Trophy, UserRoundCheck } from 'lucide-react';
import { temaCausa } from '../../datos/causas.js';
import { fotoCausa } from '../../datos/fotos.js';
import { formatearBs } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const SORTEO = [
  [UserRoundCheck, 'Solo números pagados', 'Los reservados o pendientes no entran.'],
  [Shuffle, 'Número al azar', 'El sistema lo elige, nadie a mano.'],
  [Trophy, 'Resultado publicado', 'Con número, premio y alias de quien gana.'],
];

/** A quién ayuda la rifa y cómo se hará el sorteo. */
export function CausaRifa({ causa }) {
  const { id, texto, icono: Icono } = temaCausa(causa);
  return (
    <section className="tono-petroleo seccion">
      <div className="grid items-stretch gap-6 lg:grid-cols-2">
        <figure className="revelar group relative min-h-64 overflow-hidden rounded-3xl shadow-xl shadow-tinta/20">
          <img
            src={fotoCausa(id)}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
          />
          <span
            className="absolute inset-0 bg-linear-to-t from-tinta/90 via-tinta/20 to-transparent"
            aria-hidden="true"
          />
          <figcaption className="absolute inset-x-5 bottom-5 text-white">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ambar px-3 py-1 text-xs font-extrabold text-tinta">
              <Icono className="size-3.5" aria-hidden="true" /> {texto}
            </span>
            <strong className="mt-2 block font-titulo text-2xl leading-tight font-extrabold">
              {causa.nombre}
            </strong>
            {causa.meta && <span className="text-sm">Su meta: {formatearBs(causa.meta)}</span>}
          </figcaption>
        </figure>
        <div className="flex flex-col justify-center">
          <Titulo
            etiqueta="A quién ayudas"
            icon={HeartHandshake}
            titulo="Tu número"
            resalte="también suma aquí"
            texto={causa.descripcion}
          />
          <ul className="revelar mt-5 grid gap-2.5 sm:grid-cols-3">
            {SORTEO.map(([Dibujo, nombre, detalle]) => (
              <li key={nombre} className="group flex flex-col items-center rounded-2xl bg-white p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <span className="flex size-9 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
                  <Dibujo className="size-4.5" aria-hidden="true" />
                </span>
                <strong className="mt-2 block text-sm font-extrabold">{nombre}</strong>
                <span className="text-xs text-tinta/75">{detalle}</span>
              </li>
            ))}
          </ul>
          <Button to="/causas" className="mt-5 self-center">
            Conocer las causas <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
