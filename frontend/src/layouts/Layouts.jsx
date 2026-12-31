import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { Asistente } from '../components/asistente/Asistente.jsx';
import { BarraAnuncio } from './web/BarraAnuncio.jsx';
import { BarraContacto } from './web/BarraContacto.jsx';
import { Encabezado } from './web/Encabezado.jsx';
import { Pie } from './web/Pie.jsx';
import { RoleShell } from './RoleShell.jsx';

function useVolverArriba() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
}

/** Tres franjas del color del logo que barren la pantalla al pasar de una página a otra. */
function Telon() {
  const { pathname } = useLocation();
  const primera = useRef(pathname);
  if (primera.current === pathname) return null;
  primera.current = null;
  return (
    <div
      key={pathname}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden"
    >
      {['bg-verde', 'bg-ambar', 'bg-petroleo'].map((color, i) => (
        <span
          key={color}
          className={`absolute inset-y-0 left-0 w-[18vw] animate-telon opacity-85 ${color}`}
          style={{ animationDelay: `${i * 90}ms` }}
        />
      ))}
    </div>
  );
}

/** Marco de la web. Cada página pone sus secciones a todo el ancho. */
export function PublicLayout() {
  const { pathname } = useLocation();
  useVolverArriba();
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Telon />
      <BarraAnuncio />
      <BarraContacto />
      <Encabezado />
      <main key={pathname} className="flex animate-pagina flex-1 flex-col">
        <Outlet />
      </main>
      <Pie />
      <Asistente />
    </div>
  );
}

/** Marco del panel, con el margen de los módulos. */
export function PanelLayout() {
  const { pathname } = useLocation();
  return (
    <RoleShell>
      <main key={pathname} className="animate-pagina mx-auto flex w-full max-w-[100rem] flex-1 flex-col gap-3 px-3 pt-3 pb-6 lg:px-4">
        <Outlet />
      </main>
    </RoleShell>
  );
}

/** Páginas que se ven igual dentro y fuera del panel. */
export function AdaptiveLayout() {
  const { autenticado, cargando } = useAuth();
  const { pathname } = useLocation();
  if (cargando) return null;
  if (!autenticado) return <PublicLayout />;
  return (
    <RoleShell>
      <main key={pathname} className="m-3 flex animate-pagina flex-1 flex-col overflow-clip rounded-3xl border border-tinta/10 bg-white shadow-sm lg:mx-4">
        <Outlet />
      </main>
    </RoleShell>
  );
}
