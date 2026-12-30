import { PackageCheck, PackageOpen } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs } from '../../utils/format.js';

const ACENTOS = ['acento-verde', 'acento-ambar', 'acento-petroleo'];

/** Premio de una rifa sorteada, con su número ganador y si ya se entregó. */
export function PremioSorteado({ premio, puesto }) {
  const { nombre, descripcion, valor, numeroTicketGanador, ganador, reclamado } = premio;
  const Dibujo = dibujoPremio(nombre);
  return (
    <li
      className={`inclina brillo group flex flex-col overflow-hidden rounded-3xl bg-white shadow-lg shadow-tinta/10 hover:-translate-y-1.5 hover:shadow-2xl ${ACENTOS[puesto % 3]}`}
    >
      <div className="relative isolate flex items-center gap-4 overflow-hidden bg-(--acento) p-4 text-(--sobre-acento)">
        <Dibujo
          className="absolute -right-4 -bottom-7 -z-10 size-36 -rotate-12 opacity-20"
          strokeWidth={1.2}
          aria-hidden="true"
        />
        <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-white font-titulo text-3xl font-extrabold text-tinta tabular-nums shadow-xl transition duration-700 group-hover:rotate-[360deg]">
          {numeroTicketGanador ?? '—'}
        </span>
        <p>
          <span className="block text-xs font-extrabold uppercase">{puesto + 1}.º premio</span>
          <strong className="font-titulo text-lg leading-tight font-extrabold">
            {ganador ? `@${ganador.alias}` : 'Sin número ganador'}
          </strong>
          {ganador && <span className="block text-sm">{ganador.iniciales}</span>}
        </p>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-extrabold">{nombre}</h3>
        <p className="text-sm text-tinta/75">{descripcion}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 text-sm">
          <strong className="text-(--acento-texto)">{valor && formatearBs(valor)}</strong>
          {ganador && (
            <span className="flex items-center gap-1.5 rounded-full bg-(--acento)/20 px-3 py-1 text-xs font-extrabold text-(--acento-texto)">
              {reclamado ? <PackageCheck className="size-4" /> : <PackageOpen className="size-4" />}
              {reclamado ? 'Entregado' : 'Entrega en curso'}
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
