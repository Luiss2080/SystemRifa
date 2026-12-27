import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Chispas, Franja } from './Adornos.jsx';

/** Cabecera de las páginas interiores: foto real, ruta, icono y titular al centro. */
export function Portada({ titulo, resalte, texto, foto, icon: Icono, miga = titulo, children }) {
  return (
    <section className="noche relative isolate flex min-h-[20rem] items-center overflow-hidden text-center lg:min-h-[23rem]">
      {foto && (
        <>
          <span className="paralaje absolute inset-0 -z-20" aria-hidden="true">
            <img
              src={foto}
              alt=""
              fetchPriority="high"
              className="size-full animate-acercar object-cover"
            />
          </span>
          <span
            className="absolute inset-0 -z-10 bg-linear-to-t from-tinta via-tinta/75 to-tinta/50"
            aria-hidden="true"
          />
          <span
            className="absolute inset-0 -z-10 animate-barrido bg-linear-100 from-transparent from-30% via-white/25 to-transparent to-70% motion-reduce:hidden"
            aria-hidden="true"
          />
        </>
      )}
      <Chispas />
      <Franja className="absolute inset-x-0 bottom-0" />

      <div className="mx-auto w-full max-w-4xl px-4 py-9 lg:py-11">
        <nav aria-label="Ruta" className="animate-aparecer">
          <ol className="flex items-center justify-center gap-1.5 text-sm text-white/75">
            <li>
              <Link to="/" className="transition-colors hover:text-ambar">
                Inicio
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-4" />
            </li>
            <li aria-current="page" className="font-semibold text-white">
              {miga}
            </li>
          </ol>
        </nav>
        {Icono && (
          <span className="mx-auto mt-5 flex size-14 animate-brotar items-center justify-center rounded-2xl bg-ambar text-tinta shadow-xl shadow-tinta/40 [animation-delay:150ms]">
            <Icono className="size-7" aria-hidden="true" />
          </span>
        )}
        <h1 className="mt-4 font-titulo text-3xl leading-[1.1] font-extrabold tracking-tight text-balance uppercase sm:text-4xl lg:text-5xl">
          <span className="block animate-linea">{titulo}</span>
          {resalte && (
            <span className="block animate-linea text-ambar [animation-delay:120ms]">{resalte}</span>
          )}
        </h1>
        {texto && (
          <p className="mx-auto mt-4 max-w-2xl animate-aparecer text-pretty text-white/85 [animation-delay:260ms] sm:text-lg">
            {texto}
          </p>
        )}
        {children && (
          <div className="mt-5 flex animate-aparecer flex-wrap justify-center gap-3 [animation-delay:380ms]">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
