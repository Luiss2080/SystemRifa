import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, CreditCard, LayoutDashboard, LogIn, ScanSearch, Ticket, UserPlus, UserRound } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useCierre } from '../../hooks/useCierre.js';

const INVITADO = [
  { texto: 'Ingresar', detalle: 'Ya tengo una cuenta', to: '/login', icono: LogIn, acento: 'acento-petroleo' },
  { texto: 'Crear cuenta', detalle: 'Es gratis y toma un minuto', to: '/registro', icono: UserPlus, acento: 'acento-ambar' },
  { texto: 'Verificar un boleto', detalle: 'Sin iniciar sesión', to: '/verificar', icono: ScanSearch, acento: 'acento-verde' },
];
const CON_SESION = [
  { texto: 'Mi panel', detalle: 'Tu actividad de un vistazo', to: '/panel', icono: LayoutDashboard, acento: 'acento-petroleo' },
  { texto: 'Mis tickets', detalle: 'Reservas y números', to: '/mis-tickets', icono: Ticket, acento: 'acento-ambar' },
  { texto: 'Mis pagos', detalle: 'Comprobantes enviados', to: '/mis-pagos', icono: CreditCard, acento: 'acento-verde' },
];

/** «Mi cuenta» del encabezado: ingreso y registro, o los accesos de quien ya entró. */
export function MenuCuentaWeb() {
  const { autenticado } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const cerrar = useCallback(() => setAbierto(false), []);
  const ref = useCierre(abierto, cerrar);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
        className="flex h-10 items-center gap-2 rounded-full border border-tinta/15 bg-white px-3.5 text-xs font-bold whitespace-nowrap transition hover:-translate-y-0.5 hover:border-petroleo hover:text-petroleo-oscuro"
      >
        <UserRound className="size-4 text-petroleo" aria-hidden="true" /> Mi cuenta
        <ChevronDown className={`size-3.5 transition-transform duration-300 ${abierto ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {abierto && (
        <div className="absolute right-0 z-50 mt-2 w-72 origin-top-right animate-abrir overflow-hidden rounded-3xl border border-tinta/10 bg-white shadow-2xl shadow-tinta/25">
          <p className="noche px-4 py-3 text-center font-titulo text-sm font-extrabold">
            {autenticado ? 'Qué bueno verte' : 'Tu espacio en Rifas Solidarias'}
          </p>
          <ul className="escalonado space-y-1 p-2">
            {(autenticado ? CON_SESION : INVITADO).map(({ texto, detalle, to, icono: Icono, acento }) => (
              <li key={to}>
                <Link to={to} onClick={cerrar} className={`group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-(--acento)/15 ${acento}`}>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <Icono className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-extrabold">{texto}</span>
                    <span className="block text-xs text-tinta/70">{detalle}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
