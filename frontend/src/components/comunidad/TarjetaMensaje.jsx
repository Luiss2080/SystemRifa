import { Quote } from 'lucide-react';
import { formatearFechaCorta } from '../../utils/format.js';
import { Avatar } from '../ui/Avatar.jsx';

const COLORES = [
  'bg-verde text-tinta -rotate-1',
  'bg-ambar text-tinta rotate-1',
  'bg-petroleo text-white -rotate-[0.5deg]',
];

/** Mensaje de apoyo como nota pegada en el muro. Solo muestra el alias de quien lo escribió. */
export function TarjetaMensaje({ mensaje, turno = 0, conCausa = false, className = '' }) {
  const { alias, texto, causa, creadoEn } = mensaje;
  return (
    <figure
      className={`group relative isolate flex flex-col overflow-hidden rounded-2xl p-4 text-center shadow-lg shadow-tinta/15 transition duration-300 hover:z-10 hover:scale-[1.03] hover:rotate-0 hover:shadow-2xl ${COLORES[turno % 3]} ${className}`}
    >
      <Quote
        aria-hidden="true"
        className="absolute -top-2 -right-2 -z-10 size-20 rotate-12 opacity-15 transition duration-500 group-hover:rotate-0"
      />
      <blockquote className="flex-1 text-sm leading-relaxed font-semibold text-pretty break-words whitespace-pre-line">
        {texto}
      </blockquote>
      <figcaption className="mt-3 flex items-center justify-center gap-2.5 border-t border-dashed border-current/30 pt-3">
        <Avatar nombre={alias} className="ring-2 ring-white" />
        <span className="min-w-0 text-xs">
          <strong className="block truncate font-extrabold">@{alias}</strong>
          <span className="block truncate opacity-90">
            {conCausa ? `Para ${causa.nombre}` : formatearFechaCorta(creadoEn)}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
