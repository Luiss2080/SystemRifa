import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { Asistente } from '../components/asistente/Asistente.jsx';
import { Encabezado } from './web/Encabezado.jsx';
import { Pie } from './web/Pie.jsx';
import { RoleShell } from './RoleShell.jsx';

function useVolverArriba() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
}

/** Marco de la web. Cada página pone sus secciones a todo el ancho. */
export function PublicLayout() {
  useVolverArriba();
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <Encabezado />
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      <Pie />
      <Asistente />
    </div>
  );
}

/** Marco del panel, con el margen de los módulos. */
export function PanelLayout() {
  return (
    <RoleShell>
      <main className="mx-auto flex w-full max-w-[100rem] flex-1 flex-col gap-3 px-3 pt-3 pb-6 lg:px-4">
        <Outlet />
      </main>
    </RoleShell>
  );
}

/** Páginas que se ven igual dentro y fuera del panel. */
export function AdaptiveLayout() {
  const { autenticado, cargando } = useAuth();
  if (cargando) return null;
  if (!autenticado) return <PublicLayout />;
  return (
    <RoleShell>
      <main className="m-3 flex flex-1 flex-col overflow-clip rounded-3xl border border-tinta/10 bg-white shadow-sm lg:mx-4">
        <Outlet />
      </main>
    </RoleShell>
  );
}
