import { BrandMark } from '../ui/BrandLogo.jsx';
import { colorPanel } from '../panel/colores.js';
import { evento, partes } from './plantillas.js';

function Texto({ texto, variables, vacio }) {
  if (!texto) return <span className="text-tinta/45">{vacio}</span>;
  return partes(texto, variables).map(({ texto: parte, clave, valida }, i) =>
    clave ? (
      <mark
        key={i}
        className={`rounded px-1 font-bold ${valida ? 'bg-ambar/30 text-tinta' : 'bg-rose-100 text-rose-700 line-through'}`}
      >
        {parte}
      </mark>
    ) : (
      parte
    )
  );
}

/** El aviso tal como llega a la cuenta, con datos de ejemplo resaltados. */
export function VistaPlantilla({ codigo, titulo, mensaje, variables, className = '' }) {
  const { icono: Icono, color } = evento(codigo);
  return (
    <div className={`tono-petroleo relative overflow-hidden rounded-2xl p-4 ${className}`}>
      <div className="mb-3 flex items-center gap-2 text-xs font-bold text-tinta/75">
        <BrandMark size="sm" /> Rifas Solidarias
        <span className="ml-auto font-medium">Ahora</span>
      </div>
      <article className="flex gap-3 rounded-2xl bg-white p-3.5 shadow-lg shadow-tinta/10">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${colorPanel(color).icono}`}
        >
          <Icono className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 text-left break-words">
          <h4 className="text-sm leading-snug font-extrabold">
            <Texto texto={titulo} variables={variables} vacio="Título del aviso" />
          </h4>
          <p className="mt-1 text-[13px] leading-relaxed text-tinta/80">
            <Texto texto={mensaje} variables={variables} vacio="Mensaje del aviso" />
          </p>
        </div>
      </article>
      <p className="mt-3 text-center text-xs text-tinta/70">Lo resaltado son datos de ejemplo.</p>
    </div>
  );
}
