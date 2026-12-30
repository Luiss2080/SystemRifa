import { tipoNovedad } from '../../datos/novedades.js';
import { TarjetaNovedad } from './TarjetaNovedad.jsx';

/** Novedades en orden, a los dos lados de una línea central (a la izquierda en el teléfono). */
export function LineaTiempo({ novedades }) {
  if (novedades.length === 1) {
    return (
      <div className="revelar">
        <TarjetaNovedad novedad={novedades[0]} forma="destacada" />
      </div>
    );
  }
  return (
    <ol className="relative grid gap-5 pl-9 before:absolute before:inset-y-2 before:left-3 before:w-1 before:rounded-full before:bg-(--acento) lg:grid-cols-2 lg:gap-x-20 lg:pb-10 lg:pl-0 lg:before:left-1/2 lg:before:-translate-x-1/2">
      {novedades.map((novedad, i) => {
        const { icono: Icono, acento } = tipoNovedad(novedad.tipo);
        const derecha = i % 2 === 1;
        // Sin pareja al lado, la última ocupa todo el ancho y tapa el final de la línea.
        const sola = !derecha && i === novedades.length - 1;
        return (
          <li key={novedad.novedadId} className={`relative ${acento} ${derecha ? 'lg:top-10' : ''} ${sola ? 'lg:top-10 lg:col-span-2' : ''}`}>
            <span
              className={`absolute top-6 -left-9 z-10 flex size-7 items-center justify-center rounded-full border-2 border-white bg-(--acento) text-(--sobre-acento) shadow-lg lg:size-9 ${sola ? 'lg:hidden' : ''} ${
                derecha
                  ? 'lg:-left-10 lg:-translate-x-1/2'
                  : 'lg:-right-10 lg:left-auto lg:translate-x-1/2'
              }`}
            >
              <Icono className="size-3.5 lg:size-4" aria-hidden="true" />
            </span>
            <div className="revelar h-full">
              <TarjetaNovedad novedad={novedad} forma="horizontal" />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
