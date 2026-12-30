import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { horaDe, TIPOS } from './fechas.js';

function detalleDe({ tipo, cantidad, causa }) {
  if (tipo === 'RESERVA') {
    return cantidad === 1 ? 'Vence 1 número sin pago' : `Vencen ${cantidad} números sin pago`;
  }
  return [TIPOS[tipo].detalle, causa].filter(Boolean).join(' · ');
}

/** Fechas de un día, con su hora y el acceso a cada rifa. */
export function EventosDia({ eventos }) {
  return (
    <ul className="escalonado space-y-2">
      {eventos.map((evento) => {
        const { icon: Icono, icono, texto } = TIPOS[evento.tipo];
        return (
          <li key={`${evento.tipo}-${evento.rifaId}-${evento.fecha}`}>
            <Link
              to={`/organizador/rifas/${evento.rifaId}`}
              className="group flex items-center gap-3 rounded-2xl border border-tinta/10 bg-white p-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-(--acento) hover:shadow-lg"
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${icono}`}
              >
                <Icono className="size-4.5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold text-tinta/70 tabular-nums">
                  {texto} · {horaDe(evento.fecha)}
                </span>
                <strong className="block truncate text-sm leading-tight font-extrabold">
                  {evento.nombre}
                </strong>
                <span className="block truncate text-xs text-tinta/70">{detalleDe(evento)}</span>
              </span>
              <ChevronRight
                className="size-4 shrink-0 text-tinta/40 transition group-hover:translate-x-1 group-hover:text-(--acento-texto)"
                aria-hidden="true"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
