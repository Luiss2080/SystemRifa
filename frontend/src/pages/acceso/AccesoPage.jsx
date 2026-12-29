import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import { FormularioIngreso } from '../../components/acceso/FormularioIngreso.jsx';
import { FormularioRegistro } from '../../components/acceso/FormularioRegistro.jsx';
import { PortadaAcceso } from '../../components/acceso/PortadaAcceso.jsx';
import { RedesAcceso } from '../../components/acceso/RedesAcceso.jsx';
import { Franja } from '../../components/ui/Adornos.jsx';
import { BrandMark } from '../../components/ui/BrandLogo.jsx';
import { Fichas } from '../../components/ui/Fichas.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';

const FICHAS = [
  { id: '/login', texto: 'Ingresar', icon: LogIn },
  { id: '/registro', texto: 'Crear cuenta', icon: UserPlus },
];

/** Ingreso y registro en una sola pantalla. La ruta decide la pestaña. */
export function AccesoPage() {
  const { autenticado } = useAuth();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();

  if (autenticado) return <Navigate to={state?.from || '/panel'} replace />;

  return (
    <div className="grid min-h-dvh lg:grid-cols-12">
      <PortadaAcceso ruta={pathname} />
      <main className="flex flex-col items-center justify-center gap-4 bg-linear-to-br from-petroleo via-petroleo-oscuro to-tinta px-4 py-5 lg:col-span-5">
        <div className="relative w-full max-w-md animate-abrir overflow-hidden rounded-[1.75rem] bg-white p-5 shadow-2xl shadow-black/40 sm:p-6 [&_input:not([type=checkbox])]:px-11 [&_input:not([type=checkbox])]:text-center [&_label:not(:has(input))]:w-full [&_label:not(:has(input))]:justify-center [&_label:not(:has(input))]:text-center">
          <Franja className="absolute inset-x-0 top-0" />
          <header className="mb-3 flex flex-col items-center text-center">
            <Link to="/" aria-label="Rifas Solidarias, inicio" className="relative">
              <span
                className="absolute inset-0 animate-onda rounded-2xl bg-verde/60"
                aria-hidden="true"
              />
              <BrandMark size="xl" className="relative" />
            </Link>
            <p className="mt-2 font-titulo text-lg font-extrabold">
              Rifas <span className="text-verde-oscuro">Solidarias</span>
            </p>
          </header>
          <Fichas
            etiqueta="Acceso"
            fichas={FICHAS}
            activa={pathname}
            onChange={(ruta) => navigate(ruta, { state, replace: true })}
            className="mb-4"
          />
          {pathname === '/login' ? <FormularioIngreso /> : <FormularioRegistro />}
        </div>
        <RedesAcceso className="lg:hidden" />
        <Link
          to="/"
          className="flex items-center gap-1.5 text-sm font-bold text-white transition hover:-translate-x-1"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Volver a la web
        </Link>
      </main>
    </div>
  );
}
