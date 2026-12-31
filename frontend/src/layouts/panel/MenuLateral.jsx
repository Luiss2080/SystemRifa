import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, PanelLeft } from 'lucide-react';
import { colorPanel } from '../../components/panel/colores.js';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { BrandMark } from '../../components/ui/BrandLogo.jsx';
import { Redes } from '../../components/ui/Redes.jsx';

/** Menú del panel por categorías. En pantallas grandes se pliega a solo iconos. */
export function MenuLateral({ secciones, contadores, persona, corto, onPlegar, abierto, onSalir }) {
  const [cerradas, setCerradas] = useState([]);
  const soloAncho = corto ? 'lg:hidden' : '';
  const lista = useRef(null);
  const { pathname } = useLocation();

  // El módulo abierto queda siempre a la vista, aunque la categoría esté más abajo.
  useEffect(() => {
    const activo = lista.current?.querySelector('[aria-current=page]');
    if (!activo) return;
    const caja = lista.current.getBoundingClientRect();
    const { top, bottom } = activo.getBoundingClientRect();
    if (top < caja.top || bottom > caja.bottom) {
      lista.current.scrollTop += (top + bottom) / 2 - (caja.top + caja.bottom) / 2;
    }
  }, [pathname, abierto, corto]);

  function alternar(id) {
    setCerradas((lista) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]));
  }

  return (
    <aside
      data-guia="menu"
      className={`fixed inset-y-0 left-0 z-40 flex w-66 flex-col gap-2 border-r border-tinta/10 bg-nube p-2.5 print:hidden transition-[translate,width,visibility] duration-300 lg:visible lg:translate-x-0 ${corto ? 'lg:w-18' : ''} ${abierto ? 'translate-x-0' : 'invisible -translate-x-full'}`}
    >
      <div
        className={`flex shrink-0 items-center gap-2.5 rounded-2xl bg-linear-to-br from-tinta to-petroleo p-2.5 text-white shadow-lg shadow-tinta/20 ${corto ? 'lg:flex-col' : ''}`}
      >
        <Link to="/panel" title="Ir al resumen" className="flex min-w-0 flex-1 items-center gap-2.5">
          <BrandMark size="lg" />
          <span className={`min-w-0 ${soloAncho}`}>
            <span className="block font-titulo text-sm leading-tight font-extrabold">
              Rifas <span className="text-ambar">Solidarias</span>
            </span>
            <span className="block truncate text-xs text-white/80">{persona.rol}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onPlegar}
          aria-label={corto ? 'Abrir el menú' : 'Plegar el menú'}
          title={corto ? 'Abrir el menú' : 'Plegar el menú'}
          className="hidden size-8 shrink-0 items-center justify-center rounded-lg border border-white/30 bg-white/10 transition hover:bg-white/25 lg:flex"
        >
          <PanelLeft className="size-4" />
        </button>
      </div>

      <nav ref={lista} aria-label="Panel" className="flex-1 space-y-2 overflow-y-auto [scrollbar-width:none]">
        {secciones.map(({ id, titulo, subtitulo, icono: Icono, color, modulos }) => {
          const tono = colorPanel(color);
          const cerrada = cerradas.includes(id) && !corto;
          return (
            <div
              key={id}
              className={`rounded-2xl border border-tinta/10 bg-white p-1.5 shadow-xs ${tono.acento}`}
            >
              <button
                type="button"
                onClick={() => alternar(id)}
                aria-expanded={!cerrada}
                className={`flex w-full items-center gap-2.5 rounded-xl p-1 text-left transition hover:bg-(--acento)/10 ${soloAncho}`}
              >
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${tono.icono}`}
                >
                  <Icono className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-extrabold tracking-wider uppercase">
                    {titulo}
                  </span>
                  <span className="block truncate text-[11px] text-tinta/65">{subtitulo}</span>
                </span>
                <ChevronDown
                  className={`size-3.5 text-tinta/60 transition-transform duration-300 ${cerrada ? '' : 'rotate-180'}`}
                  aria-hidden="true"
                />
              </button>
              <div
                className={`grid transition-[grid-template-rows] duration-300 ${cerrada ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'}`}
              >
                <ul
                  inert={cerrada}
                  className={`relative min-h-0 space-y-0.5 overflow-hidden before:absolute before:inset-y-1 before:left-3.5 before:border-l-2 before:border-dotted before:border-(--acento)/60 ${corto ? 'max-lg:mt-1 max-lg:pl-6 lg:before:hidden' : 'mt-1 pl-6'}`}
                >
                  {modulos.map((modulo) => (
                    <Enlace
                      key={modulo.to}
                      {...modulo}
                      cifra={contadores[modulo.contador]}
                      corto={corto}
                    />
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </nav>

      <Redes tamano="xs" className={`shrink-0 ${soloAncho}`} />

      <Link
        to="/perfil"
        title={persona.nombre}
        className="flex shrink-0 items-center gap-2.5 rounded-2xl border border-tinta/10 bg-white p-2 shadow-xs transition hover:border-petroleo/50"
      >
        <span className="relative">
          <Avatar nombre={persona.nombre} />
          <span
            title="En línea"
            className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white bg-verde"
          />
        </span>
        <span className={`min-w-0 ${soloAncho}`}>
          <span className="block truncate text-xs font-bold">{persona.nombre}</span>
          <span className="block truncate text-[11px] text-tinta/65">@{persona.alias} · En línea</span>
        </span>
      </Link>
      <button
        type="button"
        onClick={onSalir}
        title="Cerrar sesión"
        className="flex w-full shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-linear-to-r from-tinta to-petroleo px-4 py-3 text-[13px] font-bold text-white shadow-md shadow-tinta/15 transition hover:brightness-125 active:scale-[0.98]"
      >
        <LogOut className="size-4 shrink-0" aria-hidden="true" />
        <span className={soloAncho}>Cerrar sesión</span>
      </button>
    </aside>
  );
}

function Enlace({ texto, to, icono: Icono, cifra, urgente, corto }) {
  return (
    <li>
      <NavLink
        to={to}
        end={to !== '/organizador/rifas'}
        title={texto}
        className="group/enlace relative flex items-center gap-1.5 rounded-xl px-1 py-1 text-[13px] font-semibold text-tinta/75 transition hover:bg-(--acento)/10 hover:text-tinta aria-[current=page]:bg-(--acento)/20 aria-[current=page]:font-extrabold aria-[current=page]:text-tinta border border-transparent aria-[current=page]:border-(--acento)/50"
      >
        <span
          aria-hidden="true"
          className={`absolute top-1/2 -left-3.5 size-2 -translate-y-1/2 rounded-full border-2 border-(--acento) bg-white transition group-aria-[current=page]/enlace:bg-(--acento) group-aria-[current=page]/enlace:ring-4 group-aria-[current=page]/enlace:ring-(--acento)/25 ${corto ? 'lg:hidden' : ''}`}
        />
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-tinta/10 bg-white text-(--acento-texto) shadow-xs transition duration-300 group-hover/enlace:scale-110 group-hover/enlace:-rotate-6 group-aria-[current=page]/enlace:bg-(--acento) group-aria-[current=page]/enlace:text-(--sobre-acento)">
          <Icono className="size-4" aria-hidden="true" />
        </span>
        <span className={`flex-1 truncate ${corto ? 'lg:hidden' : ''}`}>{texto}</span>
        {!!cifra && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${urgente ? 'bg-ambar text-tinta' : 'bg-(--acento)/20 text-(--acento-texto)'} ${corto ? 'lg:absolute lg:-top-1 lg:right-0 lg:px-1.5' : ''}`}
          >
            {cifra}
          </span>
        )}
      </NavLink>
    </li>
  );
}
