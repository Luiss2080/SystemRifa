import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, LogIn, ShieldCheck, Trophy, UserPlus } from 'lucide-react';
import { FormularioIngreso } from '../../components/acceso/FormularioIngreso.jsx';
import { FormularioRegistro } from '../../components/acceso/FormularioRegistro.jsx';
import { Boli } from '../../components/asistente/Boli.jsx';
import { Bolillo, Chispas, Franja } from '../../components/ui/Adornos.jsx';
import { BrandLogo } from '../../components/ui/BrandLogo.jsx';
import { Fichas } from '../../components/ui/Fichas.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';

const FICHAS = [
  { id: '/login', texto: 'Ingresar', icon: LogIn },
  { id: '/registro', texto: 'Crear cuenta', icon: UserPlus },
];

const TEXTOS = {
  '/login': {
    titulo: 'Qué bueno',
    resalte: 'verte otra vez',
    texto: 'Mira tus números, tus pagos y los sorteos en los que participas.',
  },
  '/registro': {
    titulo: 'Tu número puede',
    resalte: 'cambiar una historia',
    texto: 'Crea tu cuenta gratis y participa por premios mientras apoyas una causa.',
  },
};

const VENTAJAS = [
  [Clock, 'Reserva por 15 minutos', 'Tus números quedan bloqueados mientras pagas.'],
  [ShieldCheck, 'Datos protegidos', 'En público solo se ve tu alias.'],
  [Trophy, 'Resultados a la vista', 'Cada sorteo queda publicado.'],
];

/** Ingreso y registro en una sola tarjeta. La ruta decide la pestaña. */
export function AccesoPage() {
  const { autenticado } = useAuth();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const { titulo, resalte, texto } = TEXTOS[pathname];

  if (autenticado) return <Navigate to={state?.from || '/panel'} replace />;

  return (
    <div className="tono-ambar flex min-h-screen items-center justify-center p-3 sm:p-6">
      <div className="grid w-full max-w-5xl animate-abrir overflow-hidden rounded-[2rem] bg-white shadow-2xl shadow-tinta/25 lg:grid-cols-[1fr_1.1fr]">
        <section className="noche relative isolate flex flex-col items-center justify-center gap-5 overflow-hidden p-7 text-center max-lg:hidden">
          <Chispas />
          <Franja className="absolute inset-x-0 top-0" />
          <Bolillo numero={7} color="ambar" className="absolute top-14 left-8 animate-flotar" />
          <Bolillo
            numero={24}
            color="petroleo"
            className="absolute top-24 right-8 size-14 animate-flotar [animation-delay:-2s]"
          />
          <Bolillo
            numero={15}
            className="absolute top-60 right-14 size-10 animate-flotar [animation-delay:-4s]"
          />
          <Boli className="size-40 animate-flotar drop-shadow-2xl" saluda />
          <div key={pathname}>
            <h1 className="font-titulo text-3xl leading-tight font-extrabold uppercase">
              <span className="block animate-linea">{titulo}</span>
              <span className="block animate-linea text-ambar [animation-delay:120ms]">
                {resalte}
              </span>
            </h1>
            <p className="mx-auto mt-2 max-w-sm animate-aparecer text-white/80">{texto}</p>
          </div>
          <ul className="escalonado w-full max-w-sm space-y-2 text-left">
            {VENTAJAS.map(([Icono, nombre, detalle]) => (
              <li
                key={nombre}
                className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/8 p-2.5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ambar text-tinta">
                  <Icono className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold">{nombre}</span>
                  <span className="block text-xs text-white/75">{detalle}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col justify-center p-5 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <Link to="/" aria-label="Rifas Solidarias, inicio">
              <BrandLogo />
            </Link>
            <Link
              to="/"
              className="flex items-center gap-1.5 text-sm font-bold text-petroleo-oscuro transition hover:-translate-x-1"
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Volver a la web
            </Link>
          </div>
          <Fichas
            etiqueta="Acceso"
            fichas={FICHAS}
            activa={pathname}
            onChange={(ruta) => navigate(ruta, { state, replace: true })}
            className="mb-5"
          />
          {pathname === '/login' ? <FormularioIngreso /> : <FormularioRegistro />}
        </section>
      </div>
    </div>
  );
}
