import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { urlFoto } from '../../features/novedades/novedadesApi.js';
import { formatearFechaCorta } from '../../utils/format.js';

const BOTON =
  'flex size-11 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white transition hover:bg-ambar hover:text-tinta';

/** Fotos a pantalla completa. Se pasan con las flechas, deslizando o con las miniaturas; Escape cierra. */
export function Visor({ novedades, inicial, onClose }) {
  const dialogo = useRef(null);
  const toque = useRef(null);
  const [indice, setIndice] = useState(inicial);
  const actual = novedades[indice];
  const varias = novedades.length > 1;
  const mover = (paso) => setIndice((i) => (i + paso + novedades.length) % novedades.length);

  useEffect(() => {
    const nodo = dialogo.current;
    if (!nodo.open) nodo.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      nodo.close();
    };
  }, []);

  function alPulsarTecla(e) {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (paso) mover(paso);
    if (e.key === 'Home') setIndice(0);
    if (e.key === 'End') setIndice(novedades.length - 1);
  }

  function alSoltar(e) {
    const avance = e.clientX - (toque.current ?? e.clientX);
    toque.current = null;
    if (Math.abs(avance) > 50) mover(avance < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={dialogo}
      aria-label="Galería de fotos"
      onKeyDown={alPulsarTecla}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-0 size-full max-h-none max-w-none animate-abrir bg-tinta/95 p-0 text-white backdrop:bg-tinta"
    >
      <div className="flex h-dvh flex-col gap-3 p-3 sm:p-5">
        <header className="flex items-center gap-3">
          <p className="rounded-full bg-ambar px-3 py-1 text-xs font-extrabold text-tinta tabular-nums">
            {indice + 1} / {novedades.length}
          </p>
          <div className="min-w-0 flex-1" aria-live="polite">
            <h2 className="truncate font-titulo font-extrabold">{actual.titulo}</h2>
            <p className="truncate text-xs text-white/75">
              {formatearFechaCorta(actual.creadoEn)}
              {actual.causa && ` · ${actual.causa.nombre}`}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar galería" className={BOTON}>
            <X className="size-5" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 items-center gap-3">
          {varias && (
            <button
              type="button"
              onClick={() => mover(-1)}
              aria-label="Foto anterior"
              className={`${BOTON} max-sm:hidden`}
            >
              <ChevronLeft className="size-5" />
            </button>
          )}
          <img
            key={actual.novedadId}
            src={urlFoto(actual.novedadId)}
            alt={`Foto de «${actual.titulo}»`}
            draggable={false}
            onPointerDown={(e) => {
              toque.current = e.clientX;
            }}
            onPointerUp={alSoltar}
            className="h-full min-w-0 flex-1 animate-abrir touch-pan-y rounded-2xl object-contain select-none"
          />
          {varias && (
            <button
              type="button"
              onClick={() => mover(1)}
              aria-label="Foto siguiente"
              className={`${BOTON} max-sm:hidden`}
            >
              <ChevronRight className="size-5" />
            </button>
          )}
        </div>

        {varias && (
          <ul className="mx-auto flex max-w-full gap-2 overflow-x-auto p-1 [scrollbar-width:none]">
            {novedades.map((n, i) => (
              <li key={n.novedadId} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIndice(i)}
                  aria-label={`Ver «${n.titulo}»`}
                  aria-current={i === indice}
                  className="block size-14 overflow-hidden rounded-xl opacity-55 ring-ambar transition hover:opacity-100 aria-[current=true]:opacity-100 aria-[current=true]:ring-3 sm:size-16"
                >
                  <img src={urlFoto(n.novedadId)} alt="" className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
