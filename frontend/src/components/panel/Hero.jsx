import { Chispas, Franja } from '../ui/Adornos.jsx';
import { colorPanel } from './colores.js';

/**
 * Encabezado de cada módulo: icono, nombre, qué se hace ahí y acciones principales.
 * `children` va a la derecha, por ejemplo un indicador destacado.
 */
export function PanelHero({ icon: Icono, sobre, title, resalte, subtitle, actions, children }) {
  return (
    <section className="noche relative isolate animate-aparecer overflow-hidden rounded-3xl px-5 py-5 shadow-lg shadow-tinta/15 sm:px-6">
      <Chispas />
      <Franja className="absolute inset-x-0 bottom-0" />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          {Icono && (
            <span className="flex size-14 shrink-0 animate-brotar items-center justify-center rounded-2xl bg-ambar text-tinta shadow-xl shadow-tinta/40 max-sm:size-11">
              <Icono className="size-7 max-sm:size-5" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            {sobre && (
              <p className="text-[11px] font-extrabold tracking-widest text-ambar uppercase">
                {sobre}
              </p>
            )}
            <h1 className="font-titulo text-xl leading-tight font-extrabold tracking-tight text-balance sm:text-2xl">
              {title} {resalte && <span className="text-ambar">{resalte}</span>}
            </h1>
            {subtitle && <p className="mt-1 max-w-2xl text-sm text-white/80">{subtitle}</p>}
          </div>
        </div>
        {(actions || children) && (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {children}
            {actions}
          </div>
        )}
      </div>
    </section>
  );
}

/** Encabezado de un bloque dentro del módulo. */
export function PanelSectionHeader({
  icon: Icono,
  title,
  subtitle,
  badgeText,
  actions,
  accent = 'petroleo',
  className = '',
}) {
  const color = colorPanel(accent);
  return (
    <header
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-b-[3px] border-tinta/10 bg-white px-4 py-3 shadow-sm ${color.borde} ${className}`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {Icono && (
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${color.icono}`}
          >
            <Icono className="size-4" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-sm leading-tight font-extrabold">{title}</h2>
          {subtitle && <p className="text-xs text-tinta/65">{subtitle}</p>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {badgeText && (
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${color.suave}`}>
            {badgeText}
          </span>
        )}
        {actions}
      </div>
    </header>
  );
}

/** Tarjeta blanca con título para formularios, gráficos y listas cortas. */
export function PanelCard({
  icon: Icono,
  title,
  subtitle,
  actions,
  accent = 'petroleo',
  className = '',
  children,
}) {
  const color = colorPanel(accent);
  return (
    <section
      className={`flex animate-aparecer flex-col overflow-hidden rounded-2xl border border-b-[3px] border-tinta/10 bg-white shadow-sm ${color.acento} ${color.borde} ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-tinta/10 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          {Icono && (
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${color.icono}`}
            >
              <Icono className="size-4" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-sm leading-tight font-extrabold">{title}</h2>
            {subtitle && <p className="text-xs text-tinta/65">{subtitle}</p>}
          </div>
        </div>
        {actions}
      </header>
      <div className="flex flex-1 flex-col p-4">{children}</div>
    </section>
  );
}
