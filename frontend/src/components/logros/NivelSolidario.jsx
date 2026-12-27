import { NIVELES } from '../../datos/logros.js';
import { Chispas, Franja } from '../ui/Adornos.jsx';

/** Camino de niveles: el actual destacado y cuánto falta para el siguiente. */
export function NivelSolidario({ resumen, children }) {
  const { conseguidos, indice, nivel, siguiente } = resumen;
  const Icono = nivel.icono;
  const faltan = siguiente ? siguiente.desde - conseguidos : 0;
  const tramo = siguiente ? (conseguidos - nivel.desde) / (siguiente.desde - nivel.desde) : 0;
  const avance = ((indice + tramo) / (NIVELES.length - 1)) * 100;

  return (
    <section className="noche relative isolate animate-aparecer overflow-hidden rounded-3xl p-5 shadow-lg shadow-tinta/15">
      <Chispas />
      <Franja className="absolute inset-x-0 bottom-0" />
      <div className="flex flex-wrap items-center gap-4">
        <span className="relative flex size-20 shrink-0 items-center justify-center">
          <span className="absolute inset-0 animate-girar rounded-full border-3 border-dashed border-ambar" />
          <span className="flex size-15 animate-brotar items-center justify-center rounded-full bg-ambar text-tinta shadow-xl shadow-tinta/40">
            <Icono className="size-8" aria-hidden="true" />
          </span>
        </span>
        <div className="min-w-48 flex-1">
          <p className="text-[11px] font-extrabold tracking-widest text-ambar uppercase">
            Tu nivel solidario
          </p>
          <h2 className="font-titulo text-3xl leading-tight font-extrabold">{nivel.nombre}</h2>
          <p className="text-sm text-white/85">
            {siguiente
              ? `Te ${faltan === 1 ? 'falta 1 insignia' : `faltan ${faltan} insignias`} para llegar a ${siguiente.nombre}.`
              : 'Llegaste al nivel más alto.'}
          </p>
        </div>
        {children}
      </div>

      <div className="relative mt-5 mb-1.5">
        <div className="absolute inset-x-[10%] top-4.5 h-1.5 overflow-hidden rounded-full bg-white/20">
          <span
            className="block h-full origin-left animate-avance rounded-full bg-linear-to-r from-verde to-ambar [animation-duration:1.2s]"
            style={{ width: `${avance}%` }}
          />
        </div>
        <ol className="relative grid grid-cols-5">
          {NIVELES.map(({ nombre, desde, icono: IconoNivel }, i) => (
            <li
              key={nombre}
              aria-current={i === indice ? 'step' : undefined}
              className="flex flex-col items-center text-center"
            >
              <span
                className={`flex size-10 items-center justify-center rounded-full border-2 ${i <= indice ? 'border-ambar bg-ambar text-tinta' : 'border-white/30 bg-tinta text-white/75'} ${i === indice ? 'animate-latido [--latido:var(--color-ambar)]' : ''}`}
              >
                <IconoNivel className="size-5" aria-hidden="true" />
              </span>
              <strong className="mt-1.5 text-xs font-extrabold sm:text-sm">{nombre}</strong>
              <span className="text-[11px] text-white/75 tabular-nums">
                {desde}
                <span className="max-sm:hidden"> insignias</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
