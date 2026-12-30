import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { getCatalogoRifas } from '../../features/rifas/publicApi.js';
import { useFalta } from '../../hooks/useFalta.js';
import { formatearBs } from '../../utils/format.js';

const dos = (n) => String(n).padStart(2, '0');

/** Boleto con la rifa abierta que cierra antes y su cuenta regresiva. Sin rifas no aparece. */
export function BoletoProximo() {
  const { data } = useQuery({
    queryKey: ['rifas', 'acceso'],
    queryFn: () => getCatalogoRifas({ limit: 50 }),
  });
  const rifa = data?.items
    ?.filter(({ fechaFin }) => new Date(fechaFin) > new Date())
    .sort((a, b) => a.fechaFin.localeCompare(b.fechaFin))[0];
  return rifa ? <Boleto rifa={rifa} /> : null;
}

function Boleto({ rifa }) {
  const segundos = Math.floor(useFalta(rifa.fechaFin) / 1000);
  const premio = rifa.premios?.[0]?.nombre ?? rifa.nombre;
  const Dibujo = dibujoPremio(premio);
  const partes = [
    ['días', Math.floor(segundos / 86_400)],
    ['horas', Math.floor(segundos / 3600) % 24],
    ['min', Math.floor(segundos / 60) % 60],
    ['seg', segundos % 60],
  ];

  return (
    <Link
      to={`/rifas/${rifa.rifaId}`}
      className="group relative mx-auto grid w-full max-w-2xl animate-aparecer grid-cols-[1fr_auto] items-stretch overflow-hidden rounded-2xl bg-white text-left text-tinta shadow-2xl shadow-black/30 transition duration-300 [animation-delay:300ms] hover:-translate-y-1"
    >
      <span className="flex min-w-0 items-center gap-3 p-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ambar transition duration-300 group-hover:-rotate-6">
          <Dibujo className="size-7" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-xs font-bold text-petroleo-oscuro">
            La próxima en cerrar, {formatearBs(rifa.precioTicket)} por número
          </span>
          <strong className="block truncate font-titulo text-base font-extrabold">{premio}</strong>
          <span className="block truncate text-xs text-tinta/70">
            {rifa.causa?.nombre ?? rifa.nombre}
          </span>
        </span>
      </span>
      <span className="relative flex items-center gap-1.5 border-l-2 border-dashed border-tinta/20 bg-ambar/20 px-4">
        <span
          className="absolute -top-2 -left-[9px] size-4 rounded-full bg-tinta"
          aria-hidden="true"
        />
        <span
          className="absolute -bottom-2 -left-[9px] size-4 rounded-full bg-tinta"
          aria-hidden="true"
        />
        {partes.map(([nombre, valor]) => (
          <span key={nombre} className="w-9 text-center">
            <strong className="block font-titulo text-lg leading-none font-extrabold tabular-nums">
              {dos(valor)}
            </strong>
            <span className="text-[11px] font-semibold text-tinta/70">{nombre}</span>
          </span>
        ))}
        <ChevronRight
          className="size-4 transition group-hover:translate-x-1 max-xl:hidden"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
