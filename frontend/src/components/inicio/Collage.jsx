import { useState } from 'react';
import { ArrowRight, Camera, Hand } from 'lucide-react';
import { TEMAS_CAUSA } from '../../datos/causas.js';
import { fotoCausa } from '../../datos/fotos.js';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

/** Giro y corrimiento de cada foto según su lugar en la pila. */
const LUGARES = [
  'z-60 rotate-2',
  'z-50 -rotate-6 -translate-x-8 translate-y-2 sm:-translate-x-32',
  'z-40 rotate-8 translate-x-8 translate-y-3 sm:translate-x-32',
  'z-30 -rotate-10 -translate-x-10 -translate-y-3 sm:-translate-x-52',
  'z-20 rotate-12 translate-x-10 -translate-y-2 sm:translate-x-52',
  'z-10 -translate-y-6',
];

const FRASES = {
  animales: 'Refugio, vacunas y alimento',
  salud: 'Atención que llega al barrio',
  alimento: 'Platos servidos cada día',
  ambiente: 'Árboles para el bosque',
  educacion: 'Becas, útiles y talleres',
  hogar: 'Compañía y cuidado',
};

/** Fotos apiladas como en una mesa: al tocar la de arriba pasa al final. */
export function Collage() {
  const [arriba, setArriba] = useState(0);
  const total = TEMAS_CAUSA.length;
  const pasar = () => setArriba((n) => (n + 1) % total);

  return (
    <section className="tono-ambar seccion overflow-hidden">
      <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Titulo
          izquierda
          etiqueta="A qué se apoya"
          icon={Camera}
          titulo="Seis maneras de"
          resalte="dar una mano"
          texto="Cada rifa declara el tema de su causa. Toca la foto para pasar a la siguiente."
        >
          <Button to="/causas">
            Conocer las causas <ArrowRight />
          </Button>
          <Button variant="claro" onClick={pasar}>
            <Hand /> Pasar foto
          </Button>
        </Titulo>
        <div className="revelar entra-giro">
          <div className="relative mx-auto h-88 max-w-2xl">
            {TEMAS_CAUSA.map(({ id, texto, icono: Icono, acento }, i) => {
              const lugar = (i - arriba + total) % total;
              return (
                <button
                  key={id}
                  type="button"
                  tabIndex={lugar ? -1 : undefined}
                  aria-hidden={lugar > 0}
                  aria-label={`${texto}. Pasar a la siguiente foto`}
                  onClick={lugar ? () => setArriba(i) : pasar}
                  className={`absolute inset-x-0 top-5 mx-auto w-60 rounded-lg bg-white p-2.5 pb-3 text-left text-tinta shadow-2xl shadow-tinta/30 transition duration-700 ease-out sm:w-68 ${acento} ${LUGARES[lugar]}`}
                >
                  <img
                    src={fotoCausa(id)}
                    alt=""
                    loading="lazy"
                    className="h-52 w-full rounded-md object-cover sm:h-56"
                  />
                  <span className="mt-2.5 flex items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento)">
                      <Icono className="size-5" aria-hidden="true" />
                    </span>
                    <span>
                      <strong className="block text-sm font-extrabold">{texto}</strong>
                      <span className="block text-xs text-tinta/70">{FRASES[id]}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-center text-xs text-tinta/75">
            Fotos ilustrativas de uso libre, con créditos al pie de la página.
          </p>
        </div>
      </div>
    </section>
  );
}
