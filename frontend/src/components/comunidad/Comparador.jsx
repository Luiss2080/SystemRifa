import { useState } from 'react';
import { ArrowRight, Check, GitCompareArrows, X } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { aCentavos, formatearBs, sumarMontosBs, tiempoRestante } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { MAX_COMPARAR } from './useComparador.js';

const enPremios = (r) => sumarMontosBs((r.premios ?? []).map((p) => p.valor));
const libres = (r) => r.ticketsDisponibles ?? 0;

/** `mejor` devuelve un número: gana el mayor y se marca en la tabla. */
const FILAS = [
  { texto: 'Precio por número', ver: (r) => formatearBs(r.precioTicket), mejor: (r) => -aCentavos(r.precioTicket), nota: 'Más económico' },
  { texto: 'Total en premios', ver: (r) => formatearBs(enPremios(r)), mejor: (r) => aCentavos(enPremios(r)), nota: 'Mayor premio' },
  { texto: 'Premios', ver: (r) => (r.premios ?? []).map((p) => p.nombre).join(', ') || 'Por confirmar' },
  { texto: 'Números libres', ver: (r) => `${libres(r)} de ${r.cantidadTickets}`, mejor: libres, nota: 'Más para elegir' },
  { texto: 'Números en total', ver: (r) => r.cantidadTickets, mejor: (r) => -r.cantidadTickets, nota: 'Menos números' },
  { texto: 'Cierra en', ver: (r) => tiempoRestante(r.fechaFin), mejor: (r) => -new Date(r.fechaFin), nota: 'Cierra antes' },
  { texto: 'Causa', ver: (r) => r.causa?.nombre ?? 'Sin causa' },
];

const ACENTOS = ['acento-verde', 'acento-ambar', 'acento-petroleo'];

/** Señala el mejor valor solo cuando una rifa gana sola. */
function ganadora(rifas, mejor) {
  if (!mejor) return -1;
  const valores = rifas.map(mejor);
  const tope = Math.max(...valores);
  return valores.filter((v) => v === tope).length === 1 ? valores.indexOf(tope) : -1;
}

/** Barra flotante con las rifas marcadas y ventana que las pone lado a lado. */
export function Comparador({ rifas, onQuitar, onVaciar }) {
  const [abierto, setAbierto] = useState(false);
  if (rifas.length === 0) return null;
  const faltan = 2 - rifas.length;

  return (
    <>
      <aside
        aria-label="Rifas para comparar"
        className="noche fixed bottom-4 left-3 z-30 flex w-[calc(100%-6.5rem)] animate-brotar items-center gap-2 rounded-2xl p-2 shadow-2xl shadow-tinta/40 sm:left-1/2 sm:w-auto sm:-translate-x-1/2 sm:gap-3 sm:px-3"
      >
        <ul className="flex gap-1.5">
          {Array.from({ length: MAX_COMPARAR }, (_, i) => {
            const rifa = rifas[i];
            const Dibujo = rifa && dibujoPremio(rifa.premios?.[0]?.nombre);
            return (
              <li key={rifa?.rifaId ?? `libre-${i}`}>
                {rifa ? (
                  <button
                    type="button"
                    onClick={() => onQuitar(rifa)}
                    title={`Quitar ${rifa.nombre}`}
                    aria-label={`Quitar ${rifa.nombre} de la comparación`}
                    className={`group relative flex size-10 animate-saltar items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) ${ACENTOS[i]}`}
                  >
                    <Dibujo className="size-5 transition group-hover:opacity-0" />
                    <X className="absolute size-5 opacity-0 transition group-hover:opacity-100" />
                  </button>
                ) : (
                  <span className="flex size-10 rounded-xl border-2 border-dashed border-white/35" />
                )}
              </li>
            );
          })}
        </ul>
        <p className="hidden text-sm font-bold sm:block">
          {faltan > 0 ? 'Marca otra rifa para comparar' : `${rifas.length} rifas elegidas`}
        </p>
        <Button
          variant="amber"
          size="sm"
          disabled={faltan > 0}
          onClick={() => setAbierto(true)}
          className="max-sm:flex-1"
        >
          <GitCompareArrows className="max-sm:hidden" /> Comparar
        </Button>
        <button
          type="button"
          onClick={onVaciar}
          aria-label="Vaciar la comparación"
          title="Vaciar"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 transition hover:rotate-90 hover:bg-white/25"
        >
          <X className="size-4" />
        </button>
      </aside>

      <Modal
        open={abierto && faltan <= 0}
        onClose={() => setAbierto(false)}
        icon={GitCompareArrows}
        badge="Comparador"
        title="Tus rifas, lado a lado"
        description="La marca verde señala la que destaca en cada fila."
      >
        <div className="overflow-x-auto">
          <table className="w-full table-fixed border-separate border-spacing-x-1 text-center text-[11px] sm:border-spacing-x-1.5 sm:text-sm">
            <thead>
              <tr>
                <td className="w-16 sm:w-32" />
                {rifas.map((r, i) => {
                  const Dibujo = dibujoPremio(r.premios?.[0]?.nombre);
                  return (
                    <th
                      key={r.rifaId}
                      scope="col"
                      className={`animate-aparecer rounded-t-2xl bg-(--acento) p-2 align-top sm:p-3 text-(--sobre-acento) ${ACENTOS[i]}`}
                    >
                      <Dibujo className="mx-auto size-8" aria-hidden="true" />
                      <span className="mt-1.5 line-clamp-3 font-titulo leading-tight font-extrabold">
                        {r.nombre}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {FILAS.map(({ texto, ver, mejor, nota }) => {
                const gana = ganadora(rifas, mejor);
                return (
                  <tr key={texto} className="odd:bg-nube">
                    <th scope="row" className="py-2.5 text-left font-bold text-tinta/75 sm:px-2 sm:text-xs">
                      {texto}
                    </th>
                    {rifas.map((r, i) => (
                      <td
                        key={r.rifaId}
                        className={`px-1 py-2.5 font-semibold break-words sm:px-2 ${i === gana ? 'bg-verde/20 font-extrabold' : ''}`}
                      >
                        {ver(r)}
                        {i === gana && (
                          <span className="mx-auto mt-0.5 flex w-fit items-center gap-1 text-[10px] text-verde-oscuro sm:text-[11px]">
                            <Check className="size-3 max-sm:hidden" aria-hidden="true" /> {nota}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
              <tr>
                <td />
                {rifas.map((r, i) => (
                  <td key={r.rifaId} className={`pt-3 ${ACENTOS[i]}`}>
                    <Button size="sm" to={`/rifas/${r.rifaId}`} aria-label={`Elegir ${r.nombre}`}>
                      Elegir <ArrowRight className="max-sm:hidden" />
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Modal>
    </>
  );
}
