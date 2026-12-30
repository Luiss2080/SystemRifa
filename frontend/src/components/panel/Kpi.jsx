import { Contador } from '../ui/Contador.jsx';
import { colorPanel, TURNOS } from './colores.js';

/** Cifra de resumen, con icono o con un anillo de avance (`parte`, de 0 a 1). */
export function PanelKpiCard({ label, value, trendText, icon: Icono, accent = 'petroleo', parte }) {
  const color = colorPanel(accent);
  const porcentaje = Math.round(Math.min(1, Math.max(0, parte ?? 0)) * 100);

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-b-[3px] border-tinta/10 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${color.borde}`}
    >
      <span
        className={`pointer-events-none absolute -right-6 -bottom-10 size-24 rounded-full opacity-40 blur-2xl transition-opacity duration-500 group-hover:opacity-100 ${color.halo}`}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-bold text-tinta/70">{label}</p>
          <p className="mt-1 font-titulo text-2xl leading-none whitespace-nowrap max-sm:text-lg font-extrabold tracking-tight">
            <Contador valor={value} />
          </p>
        </div>
        {parte !== undefined ? (
          <div className="relative size-12 shrink-0">
            <svg viewBox="0 0 44 44" className="size-12 -rotate-90 fill-none" aria-hidden="true">
              <circle cx="22" cy="22" r="18" strokeWidth="4" className="stroke-tinta/10" />
              {porcentaje > 0 && (
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  strokeWidth="4"
                  pathLength="100"
                  strokeDasharray={`${porcentaje} 100`}
                  className={`animate-dibujar ${color.trazo}`}
                />
              )}
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold tabular-nums">
              {porcentaje}%
            </span>
          </div>
        ) : (
          Icono && (
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${color.icono}`}
            >
              <Icono className="size-5" aria-hidden="true" />
            </span>
          )
        )}
      </div>
      {trendText && (
        <p
          className={`relative mt-2.5 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${color.suave}`}
        >
          {trendText}
        </p>
      )}
    </div>
  );
}

const COLUMNAS = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'grid-cols-2 xl:grid-cols-4' };

/** Fila de cifras. Si no se indica color, los tres del logo se turnan. */
export function PanelKpiGrid({ items = [] }) {
  return (
    <section className={`escalonado grid gap-3 ${COLUMNAS[Math.min(items.length, 4)] || ''}`}>
      {items.map((item, i) => (
        <PanelKpiCard key={item.label} accent={TURNOS[i % 3]} {...item} />
      ))}
    </section>
  );
}
