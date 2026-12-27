import { urlFoto } from '../../features/novedades/novedadesApi.js';
import { tipoNovedad } from '../../datos/novedades.js';

/** Foto de la novedad. Si no tiene, un fondo con el icono de su tipo: nunca una foto de archivo. */
export function FotoNovedad({ novedad, src, className = '' }) {
  const { icono: Icono } = tipoNovedad(novedad.tipo);
  const foto = src ?? (novedad.tieneImagen ? urlFoto(novedad.novedadId) : null);

  return (
    <div className={`relative overflow-hidden bg-(--acento) ${className}`}>
      {foto ? (
        <img
          src={foto}
          alt={`Foto de «${novedad.titulo || 'la novedad'}»`}
          loading="lazy"
          className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105"
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-(--sobre-acento)">
          <Icono
            className="size-14 opacity-80 transition duration-500 group-hover:scale-110 group-hover:-rotate-6"
            aria-hidden="true"
          />
        </span>
      )}
    </div>
  );
}
