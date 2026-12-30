import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatearFecha } from '../../utils/format.js';
import { textoFecha } from '../../utils/mes.js';
import { BotonCalendario } from './BotonCalendario.jsx';
import { TIPOS } from './eventos.js';

/** Lista de fechas con su día en grande. Los cierres que faltan se pueden agendar. */
export function ListaEventos({ eventos }) {
  return (
    <ol className="escalonado space-y-2.5">
      {eventos.map(({ id, tipo, dia, fecha, titulo, detalle, to, rifa }) => {
        const { texto, icono: Icono, acento } = TIPOS[tipo];
        return (
          <li
            key={id}
            className={`brillo relative flex items-center gap-3 overflow-hidden rounded-2xl bg-white p-2.5 shadow-md shadow-tinta/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl ${acento}`}
          >
            <span className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-(--acento) py-2 text-(--sobre-acento)">
              <strong className="font-titulo text-2xl leading-none font-extrabold">
                {Number(dia.slice(8))}
              </strong>
              <span className="text-[11px] font-extrabold uppercase">{textoFecha(dia, { month: 'short' })}</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-(--acento-texto)">
                <Icono className="size-3.5" aria-hidden="true" /> {texto} · {formatearFecha(fecha).slice(-5)}
              </p>
              <p className="text-sm leading-tight font-extrabold">{titulo}</p>
              <p className="truncate text-xs text-tinta/70">{detalle}</p>
            </div>
            {tipo === 'cierra' && (
              <BotonCalendario
                rifas={[rifa]}
                size="sm"
                variant="secondary"
                aria-label={`Agendar el cierre de ${titulo}`}
                className="px-2.5!"
              >
                <span className="max-sm:hidden">Agendar</span>
              </BotonCalendario>
            )}
            <Link
              to={to}
              aria-label={`Ver ${titulo}`}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--acento) text-(--sobre-acento) transition hover:scale-110"
            >
              <ArrowRight className="size-4" />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
