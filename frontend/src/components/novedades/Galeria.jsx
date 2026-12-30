import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { tipoNovedad } from '../../datos/novedades.js';
import { FotoNovedad } from './FotoNovedad.jsx';
import { Visor } from './Visor.jsx';

/** Mosaico con las fotos de las novedades. Cada una abre el visor a pantalla completa. */
export function Galeria({ novedades }) {
  const [abierta, setAbierta] = useState(null);
  const conFoto = novedades.filter((n) => n.tieneImagen);

  return (
    <>
      <ul className="escalonado flex flex-wrap gap-3">
        {conFoto.map((novedad, i) => (
          <li
            key={novedad.novedadId}
            className={`h-44 flex-[1_1_40%] sm:h-52 lg:flex-[1_1_28%] ${tipoNovedad(novedad.tipo).acento}`}
          >
            <button
              type="button"
              onClick={() => setAbierta(i)}
              className="group relative block size-full overflow-hidden rounded-2xl text-left shadow-lg shadow-tinta/15"
            >
              <FotoNovedad novedad={novedad} className="size-full" />
              <span
                className="absolute inset-0 bg-linear-to-t from-tinta/85 via-tinta/10 to-transparent"
                aria-hidden="true"
              />
              <span className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-(--acento) text-(--sobre-acento) transition group-hover:scale-110">
                <Maximize2 className="size-4" aria-hidden="true" />
              </span>
              <span className="absolute inset-x-3 bottom-3 line-clamp-2 text-sm leading-tight font-extrabold text-white">
                {novedad.titulo}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {abierta !== null && (
        <Visor novedades={conFoto} inicial={abierta} onClose={() => setAbierta(null)} />
      )}
    </>
  );
}
