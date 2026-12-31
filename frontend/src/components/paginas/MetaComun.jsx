import { Link } from 'react-router-dom';
import { Target } from 'lucide-react';
import { temaCausa } from '../../datos/causas.js';
import { aCentavos, formatearBs, sumarMontosBs } from '../../utils/format.js';
import { Contador } from '../ui/Contador.jsx';
import { Titulo } from '../ui/Titulo.jsx';

/** Avance de todas las causas juntas y de cada una, de mayor a menor recaudación. */
export function MetaComun({ causas }) {
  const recaudado = sumarMontosBs(causas.map((c) => c.recaudado));
  const meta = sumarMontosBs(causas.map((c) => c.meta));
  const parte = aCentavos(meta) ? aCentavos(recaudado) / aCentavos(meta) : 0;
  const orden = [...causas].sort((a, b) => aCentavos(b.recaudado) - aCentavos(a.recaudado)).slice(0, 6);
  const mayor = Math.max(1, ...orden.map((c) => aCentavos(c.recaudado)));

  return (
    <section className="noche seccion relative isolate overflow-hidden">
      <Titulo oscuro etiqueta="Meta en común" icon={Target} titulo="Lo que ya" resalte="sumamos juntos" />
      <div className="revelar mt-7 grid items-center gap-6 rounded-3xl border border-white/20 bg-white/8 p-5 backdrop-blur-sm sm:p-7 lg:grid-cols-[auto_minmax(0,1fr)]">
        <div className="relative mx-auto flex size-60 items-center justify-center text-center">
          <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90 fill-none" aria-hidden="true">
            <circle cx="22" cy="22" r="19.5" strokeWidth="3" className="stroke-white/15" />
            <circle
              cx="22"
              cy="22"
              r="19.5"
              strokeWidth="3"
              pathLength="100"
              strokeDasharray={`${Math.max(1, Math.min(100, parte * 100))} 100`}
              strokeLinecap="round"
              className="animate-dibujar stroke-ambar"
            />
          </svg>
          <p>
            <Contador valor={formatearBs(recaudado)} className="block font-titulo text-3xl font-extrabold" />
            <span className="block text-xs text-white/80">de {formatearBs(meta)}</span>
            <span className="mt-2 inline-block rounded-full bg-ambar px-3 py-1 text-sm font-extrabold text-tinta tabular-nums">
              {parte.toLocaleString('es-BO', { style: 'percent', maximumFractionDigits: 1 })}
            </span>
          </p>
        </div>
        <ul className="grid min-w-0 gap-2.5 md:grid-cols-2">
          {orden.map((causa) => {
            const { icono: Icono, acento } = temaCausa(causa);
            return (
              <li key={causa.causaId} className={`min-w-0 ${acento}`}>
                <Link
                  to={`/explorar?causa=${causa.causaId}`}
                  className="group flex h-full items-center gap-3 rounded-2xl bg-white p-3 text-tinta transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) transition group-hover:-rotate-6">
                    <Icono className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex justify-between gap-2 text-sm">
                      <strong className="line-clamp-2 leading-tight font-extrabold">{causa.nombre}</strong>
                      <strong className="shrink-0 tabular-nums">{formatearBs(causa.recaudado)}</strong>
                    </span>
                    <span className="mt-2 block h-2 overflow-hidden rounded-full bg-tinta/10">
                      <span
                        className="block h-full origin-left animate-avance rounded-full bg-(--acento) [animation-duration:900ms]"
                        style={{ width: `${(aCentavos(causa.recaudado) / mayor) * 100}%` }}
                      />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-4 text-center text-xs text-white/75">
        Solo cuenta pagos confirmados por administración. Las barras comparan las causas entre sí.
      </p>
    </section>
  );
}
