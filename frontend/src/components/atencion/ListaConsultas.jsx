import { motivoPorId } from '../../datos/consultas.js';
import { formatearFecha } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';

/** Consultas de la bandeja. La elegida queda marcada y las nuevas llevan un punto. */
export function ListaConsultas({ consultas, elegida, onElegir }) {
  return (
    <ul className="escalonado flex-1 space-y-2">
      {consultas.map((consulta) => {
        const { consultaId, nombre, motivo, mensaje, estado, creadoEn } = consulta;
        const { icono: Icono, texto } = motivoPorId(motivo);
        return (
          <li key={consultaId}>
            <button
              type="button"
              aria-pressed={consultaId === elegida}
              onClick={() => onElegir(consultaId)}
              className="group flex w-full gap-3 rounded-xl border border-transparent bg-(--acento)/8 p-3 text-left transition hover:bg-(--acento)/18 aria-pressed:border-(--acento) aria-pressed:bg-(--acento)/18 aria-pressed:shadow-md"
            >
              <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) transition group-hover:-rotate-6">
                <Icono className="size-4.5" aria-hidden="true" />
                {estado === 'NUEVA' && (
                  <span className="absolute -top-1 -right-1 size-3 animate-latido rounded-full border-2 border-white bg-ambar [--latido:var(--color-ambar)]" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <strong className="truncate text-sm">{nombre}</strong>
                  <Badge estado={estado} />
                </span>
                <span className="mt-0.5 line-clamp-2 text-xs wrap-anywhere text-tinta/75">{mensaje}</span>
                <span className="mt-1 block text-[11px] font-semibold text-tinta/60">
                  {texto}, {formatearFecha(creadoEn)}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
