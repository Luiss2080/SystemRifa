import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, House, RefreshCw } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { moduloDe } from '../../datos/menuPanel.js';
import { Button } from '../ui/Button.jsx';
import { colorPanel } from './colores.js';

/** Onda con los tres colores del logo, pegada a la esquina del encabezado. */
function Onda() {
  return (
    <svg
      viewBox="0 0 400 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 -z-10 h-13 w-[55%] max-w-md animate-linea max-sm:h-4 max-sm:w-[45%]"
    >
      <defs>
        <linearGradient id="onda-panel">
          <stop offset="0" stopColor="var(--color-ambar)" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="var(--color-verde)" />
          <stop offset="1" stopColor="var(--color-petroleo)" />
        </linearGradient>
      </defs>
      <path d="M0 0H400V56C310 62 260 56 190 58S70 40 0 0Z" fill="url(#onda-panel)" />
    </svg>
  );
}

/** Vuelve a pedir los datos que se ven en pantalla. */
function Actualizar() {
  const cliente = useQueryClient();
  const ocupado = useIsFetching() > 0;
  return (
    <Button variant="secondary" onClick={() => cliente.invalidateQueries({ refetchType: 'active' })}>
      <RefreshCw className={ocupado ? 'animate-spin' : ''} aria-hidden="true" /> Actualizar
    </Button>
  );
}

/**
 * Encabezado de cada módulo: miga, icono, nombre en dos colores, qué se hace ahí y acciones.
 * `sobre` cambia el tema de la línea superior; `children` va junto a las acciones.
 */
export function PanelHero({ icon: Icono, sobre, title, resalte, subtitle, actions, children }) {
  const { pathname } = useLocation();
  const { seccion, tema, texto, color, to } = moduloDe(pathname);
  const tono = colorPanel(color);
  const miga = [seccion, texto].filter(Boolean);

  return (
    <section
      className={`relative isolate animate-aparecer overflow-hidden rounded-3xl border border-b-[3px] border-tinta/10 bg-white px-5 pt-4 pb-5 shadow-sm sm:px-6 ${tono.borde}`}
    >
      <Onda />
      <nav aria-label="Miga" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-tinta/70">
        <Link to="/panel" className="flex items-center gap-1.5 transition hover:text-(--acento-texto)">
          <House className="size-3.5 text-(--acento-texto)" aria-hidden="true" /> Panel
        </Link>
        {miga.map((parte, i) => (
          <span key={parte} className="flex items-center gap-1.5">
            <ChevronRight className="size-3" aria-hidden="true" />
            {i === 1 && to && pathname !== to ? (
              <Link to={to} className="transition hover:text-(--acento-texto)">
                {parte}
              </Link>
            ) : (
              <span className={i === 1 ? 'font-extrabold text-tinta' : ''}>{parte}</span>
            )}
          </span>
        ))}
      </nav>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 basis-80 items-center gap-4">
          {Icono && (
            <span
              className={`flex size-14 shrink-0 animate-brotar items-center justify-center rounded-2xl shadow-lg shadow-tinta/20 max-sm:size-12 ${tono.icono}`}
            >
              <Icono className="size-7 max-sm:size-6" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-widest text-(--acento-texto) uppercase">
              {sobre ?? [seccion, tema].filter(Boolean).join(' · ')}
            </p>
            <h1 className="text-xl leading-tight font-extrabold tracking-tight text-balance sm:text-2xl">
              {title} {resalte && <span className="text-(--acento-texto)">{resalte}</span>}
            </h1>
            {subtitle && <p className="mt-0.5 max-w-3xl text-sm text-tinta/70">{subtitle}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:justify-center print:hidden">
          {children}
          <Actualizar />
          {actions}
        </div>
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
