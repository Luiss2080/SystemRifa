import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Headset, House, LayoutDashboard, LogIn, Menu, Ticket, X } from 'lucide-react';
import { Franja } from '../../components/ui/Adornos.jsx';
import { BrandLogo } from '../../components/ui/BrandLogo.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { MENU_WEB } from '../../datos/menuWeb.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useCierre } from '../../hooks/useCierre.js';
import { MenuCuentaWeb } from './MenuCuentaWeb.jsx';

const estaEn = (grupo, ruta) => grupo.enlaces.some(({ to }) => to.split('?')[0] === ruta);

/** Encabezado de la web: mega menú de tres grupos y acceso a la cuenta. */
export function Encabezado() {
  const { autenticado } = useAuth();
  const { pathname, search } = useLocation();
  const [grupo, setGrupo] = useState(null);
  const [movil, setMovil] = useState(false);
  const cerrar = useCallback(() => {
    setGrupo(null);
    setMovil(false);
  }, []);
  const ref = useCierre(Boolean(grupo) || movil, cerrar);

  useEffect(cerrar, [pathname, search, cerrar]);

  return (
    <header ref={ref} className="sticky top-0 z-40 bg-white/95 shadow-sm backdrop-blur-md">
      <span
        aria-hidden="true"
        className="avance-pagina absolute inset-x-0 -bottom-0.5 z-10 h-1 origin-left bg-linear-to-r from-verde via-ambar to-petroleo"
      />
      <Franja />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">
        <Link to="/" aria-label="Rifas Solidarias, inicio">
          <BrandLogo size="lg" />
        </Link>

        <nav
          aria-label="Principal"
          className="hidden items-center gap-1 lg:flex"
          onMouseLeave={() => setGrupo(null)}
        >
          <Directo to="/" icono={House} texto="Inicio" activo={pathname === '/'} onMouseEnter={() => setGrupo(null)} />
          {MENU_WEB.map((g) => {
            const abierto = grupo === g.id;
            return (
              <div key={g.id} className={g.acento} onMouseEnter={() => setGrupo(g.id)}>
                <button
                  type="button"
                  aria-expanded={abierto}
                  onClick={() => setGrupo(g.id)}
                  className={`flex h-16 items-center gap-1.5 border-b-[3px] px-2.5 text-sm font-bold whitespace-nowrap transition xl:px-3 ${
                    abierto || estaEn(g, pathname)
                      ? 'border-(--acento) text-(--acento-texto)'
                      : 'border-transparent hover:text-(--acento-texto)'
                  }`}
                >
                  <g.icono className="size-4 text-(--acento)" aria-hidden="true" />
                  {g.texto}
                  <ChevronDown
                    className={`size-3.5 transition-transform duration-300 ${abierto ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
                {abierto && <Mega grupo={g} />}
              </div>
            );
          })}
          <Directo to="/contacto" icono={Headset} texto="Contacto" activo={pathname === '/contacto'} onMouseEnter={() => setGrupo(null)} />
        </nav>

        <div className="flex items-center gap-2">
          <MenuCuentaWeb />
          <Button to="/explorar" variant="amber" size="sm" className="h-10 max-xl:hidden">
            <Ticket /> Elegir número
          </Button>
          <button
            type="button"
            onClick={() => setMovil((v) => !v)}
            aria-expanded={movil}
            aria-label={movil ? 'Cerrar menú' : 'Abrir menú'}
            className="flex size-10 items-center justify-center rounded-xl border border-tinta/15 lg:hidden"
          >
            {movil ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {movil && <MenuMovil autenticado={autenticado} />}
    </header>
  );
}

/** Enlace sin desplegable, con el mismo aspecto que los grupos. */
function Directo({ to, icono: Icono, texto, activo, ...resto }) {
  return (
    <Link
      to={to}
      aria-current={activo ? 'page' : undefined}
      className="flex h-16 items-center gap-1.5 border-b-[3px] border-transparent px-2.5 text-sm font-bold whitespace-nowrap transition hover:text-petroleo-oscuro aria-[current=page]:border-petroleo aria-[current=page]:text-petroleo-oscuro xl:px-3"
      {...resto}
    >
      <Icono className="size-4 text-petroleo" aria-hidden="true" /> {texto}
    </Link>
  );
}

function Mega({ grupo }) {
  return (
    <div className="absolute inset-x-0 top-full animate-aparecer border-t border-tinta/10 bg-white shadow-2xl shadow-tinta/15 [animation-duration:250ms]">
      <div className="mx-auto grid max-w-6xl grid-cols-4 gap-3 p-5">
        <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-(--acento) p-5 text-(--sobre-acento)">
          <grupo.icono
            className="absolute -right-6 -bottom-6 size-32 rotate-12 opacity-20"
            aria-hidden="true"
          />
          <p className="font-titulo text-lg leading-tight font-extrabold">{grupo.lema}</p>
          <Button to={grupo.accion.to} variant="claro" size="sm" className="mt-5 self-start">
            {grupo.accion.texto} <ArrowRight />
          </Button>
        </div>
        <div
          className={`col-span-3 grid gap-3 ${grupo.enlaces.length === 4 ? 'grid-cols-2' : 'grid-cols-3'}`}
        >
          {grupo.enlaces.map((enlace) => (
            <EnlaceMenu key={enlace.to} {...enlace} />
          ))}
        </div>
      </div>
    </div>
  );
}

function EnlaceMenu({ to, texto, detalle, icono: Icono }) {
  return (
    <Link
      to={to}
      className="group flex items-start gap-3 rounded-2xl border border-tinta/10 bg-(--acento)/8 p-4 transition duration-300 hover:-translate-y-1 hover:border-(--acento) hover:shadow-lg"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
        <Icono className="size-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-sm font-extrabold">{texto}</span>
        <span className="mt-0.5 block text-xs text-tinta/70">{detalle}</span>
      </span>
    </Link>
  );
}

function MenuMovil({ autenticado }) {
  return (
    <nav
      aria-label="Principal"
      className="escalonado max-h-[calc(100dvh-5rem)] space-y-4 overflow-y-auto border-t border-tinta/10 bg-white p-4 lg:hidden"
    >
      {MENU_WEB.map((g) => (
        <div key={g.id} className={g.acento}>
          <p className="mb-2 flex items-center gap-2 text-xs font-extrabold tracking-wider text-(--acento-texto) uppercase">
            <g.icono className="size-4" aria-hidden="true" /> {g.texto}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {g.enlaces.map((enlace) => (
              <EnlaceMenu key={enlace.to} {...enlace} />
            ))}
          </div>
        </div>
      ))}
      <Button to={autenticado ? '/panel' : '/login'} className="w-full">
        {autenticado ? <LayoutDashboard /> : <LogIn />}
        {autenticado ? 'Ir a mi panel' : 'Ingresar a mi cuenta'}
      </Button>
    </nav>
  );
}
