import { Contador } from '../ui/Contador.jsx';
import { colorPanel, TURNOS } from './colores.js';

function Anillo({ parte, trazo }) {
  const porcentaje = Math.round(Math.min(1, Math.max(0, parte)) * 100);
  return (
    <span className="relative size-13 shrink-0" role="img" aria-label={`${porcentaje} %`}>
      <svg viewBox="0 0 44 44" className="size-full -rotate-90 fill-none" aria-hidden="true">
        <circle cx="22" cy="22" r="18" strokeWidth="5" className="stroke-tinta/10" />
        {porcentaje > 0 && (
          <circle
            cx="22"
            cy="22"
            r="18"
            strokeWidth="5"
            pathLength="100"
            strokeDasharray={`${porcentaje} 100`}
            className={`animate-dibujar ${trazo}`}
          />
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-extrabold tabular-nums">
        {porcentaje}%
      </span>
    </span>
  );
}

const ANCHO = 80;
const ALTO = 34;

/** Curva pequeña con los valores de una serie, del más antiguo al más reciente. */
function Curva({ serie, trazo }) {
  const mayor = Math.max(1, ...serie);
  const puntos = serie.map((valor, i) => [
    (i * ANCHO) / Math.max(1, serie.length - 1),
    ALTO - 3 - (valor / mayor) * (ALTO - 6),
  ]);
  const linea = puntos.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  return (
    <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="h-9 w-20 shrink-0 fill-none" aria-hidden="true">
      <path d={`${linea}V${ALTO}H0Z`} className="fill-(--acento) opacity-15" />
      <path d={linea} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={trazo} />
    </svg>
  );
}

/**
 * Cifra de resumen: nombre, icono, número, etiqueta de contexto (`trendText`) y una frase (`texto`).
 * Lleva un anillo con `parte` (de 0 a 1) o una curva con `serie`, siempre con datos de la base.
 */
export function PanelKpiCard({ label, value, trendText, texto, icon: Icono, accent = 'petroleo', parte, serie }) {
  const color = colorPanel(accent);

  return (
    <div
      className={`group relative isolate flex flex-col overflow-hidden rounded-3xl border border-tinta/10 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${color.acento}`}
    >
      <span
        aria-hidden="true"
        className={`absolute -right-7 -bottom-9 -z-10 size-18 rounded-full opacity-90 transition duration-500 group-hover:scale-125 ${color.halo}`}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] leading-tight font-bold text-tinta/75">{label}</p>
        {Icono && (
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl shadow-md shadow-tinta/15 transition duration-300 group-hover:scale-110 group-hover:-rotate-6 max-sm:size-9 ${color.icono}`}
          >
            <Icono className="size-5" aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-1.5 font-titulo text-[1.7rem] leading-none font-extrabold tracking-tight whitespace-nowrap max-sm:text-xl">
        <Contador valor={value} />
      </p>
      <hr className="my-3 border-dashed border-tinta/20" />
      <div className="flex flex-1 items-center justify-between gap-2 max-sm:flex-col max-sm:items-start">
        <div className="min-w-0">
          {trendText && (
            <p className={`w-fit rounded-xl px-2.5 py-1 text-xs leading-tight font-bold ${color.suave}`}>{trendText}</p>
          )}
          {texto && <p className="mt-1.5 text-xs leading-snug text-tinta/70">{texto}</p>}
        </div>
        {parte !== undefined && <Anillo parte={parte || 0} trazo={color.trazo} />}
        {serie?.length > 1 && <Curva serie={serie} trazo={color.trazo} />}
      </div>
    </div>
  );
}

const COLUMNAS = { 1: '', 2: 'grid-cols-2', 3: 'grid-cols-2 lg:grid-cols-3', 4: 'grid-cols-2 xl:grid-cols-4' };

/** Fila de cifras. Si no se indica color, los tres del logo se turnan. */
export function PanelKpiGrid({ items = [] }) {
  return (
    <section
      aria-label="Resumen"
      className={`escalonado grid gap-3 ${COLUMNAS[Math.min(items.length, 4)] || ''}`}
    >
      {items.map((item, i) => (
        <PanelKpiCard key={item.label} accent={TURNOS[i % 3]} {...item} />
      ))}
    </section>
  );
}
