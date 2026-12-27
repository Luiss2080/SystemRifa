import { Check, Lock } from 'lucide-react';
import { formatearBs } from '../../utils/format.js';

const ACENTOS = ['acento-verde', 'acento-ambar', 'acento-petroleo'];

/** Medalla de un logro: a color si se consiguió, o con el avance que lleva. */
export function Insignia({ logro, turno = 0 }) {
  const { titulo, detalle, icono: Icono, meta, actual, avance, conseguido, enBs } = logro;
  const cifra = (n) => (enBs ? formatearBs(n) : n);

  return (
    <article
      className={`group relative flex items-center gap-3.5 overflow-hidden rounded-2xl border border-b-[3px] p-3.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${ACENTOS[turno % 3]} ${conseguido ? 'brillo border-(--acento) bg-(--acento) text-(--sobre-acento)' : 'border-tinta/10 border-b-(--acento) bg-white'}`}
    >
      <span className="relative flex size-16 shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 44 44"
          className="absolute inset-0 -rotate-90 fill-none"
          aria-hidden="true"
        >
          <circle
            cx="22"
            cy="22"
            r="20"
            strokeWidth="3"
            className={conseguido ? 'stroke-white/40' : 'stroke-tinta/10'}
          />
          {avance > 0 && (
            <circle
              cx="22"
              cy="22"
              r="20"
              strokeWidth="3"
              pathLength="100"
              strokeLinecap="round"
              strokeDasharray={`${avance * 100} 100`}
              className={`animate-dibujar ${conseguido ? 'stroke-white' : 'stroke-(--acento)'}`}
            />
          )}
        </svg>
        <span
          className={`flex size-11 items-center justify-center rounded-full transition duration-500 group-hover:rotate-12 ${conseguido ? 'bg-white text-(--acento-texto) shadow-lg shadow-tinta/20' : 'bg-(--acento)/12 text-(--acento-texto)'}`}
        >
          <Icono className="size-5.5" aria-hidden="true" />
        </span>
        <span
          className={`absolute -right-0.5 bottom-0 flex size-5.5 items-center justify-center rounded-full ring-2 ${conseguido ? 'bg-tinta text-white ring-white' : 'bg-white text-tinta/60 ring-tinta/10'}`}
        >
          {conseguido ? <Check className="size-3" /> : <Lock className="size-3" />}
        </span>
      </span>
      <div className="min-w-0">
        <h3 className="leading-tight font-extrabold">{titulo}</h3>
        <p className={`text-xs ${conseguido ? 'opacity-90' : 'text-tinta/70'}`}>{detalle}</p>
        <p className="mt-1 text-xs font-extrabold tabular-nums">
          {conseguido ? '¡Conseguida!' : `${cifra(actual)} de ${cifra(meta)}`}
        </p>
      </div>
    </article>
  );
}
