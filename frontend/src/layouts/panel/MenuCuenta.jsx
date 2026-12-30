import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Compass, House, LogOut, Ticket, UserRound } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { useCierre } from '../../hooks/useCierre.js';
import { INICIAR_RECORRIDO } from './pasosRecorrido.js';

const ENLACES = [
  { texto: 'Mi perfil', to: '/perfil', icono: UserRound, acento: 'acento-verde' },
  { texto: 'Mis tickets', to: '/mis-tickets', icono: Ticket, acento: 'acento-ambar' },
  { texto: 'Ir a la web', to: '/', icono: House, acento: 'acento-petroleo' },
];

const FILA =
  'group flex w-full items-center gap-2.5 rounded-xl p-2 text-left text-sm font-semibold transition hover:bg-(--acento)/15';
const ICONO =
  'flex size-8 items-center justify-center rounded-lg bg-(--acento) text-(--sobre-acento) transition group-hover:scale-110 group-hover:-rotate-6 [&>svg]:size-4';

/** Menú de la cuenta en la barra superior. */
export function MenuCuenta({ persona, onSalir }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = useCallback(() => setAbierto(false), []);
  const ref = useCierre(abierto, cerrar);

  return (
    <div ref={ref} className="relative" data-guia="cuenta">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-label="Menú de la cuenta"
        className="flex items-center gap-1 rounded-full transition hover:scale-105"
      >
        <Avatar nombre={persona.nombre} />
        <ChevronDown
          className={`size-3.5 text-tinta/60 transition-transform duration-300 max-sm:hidden ${abierto ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      {abierto && (
        <div className="absolute right-0 mt-2 w-64 origin-top-right animate-abrir overflow-hidden rounded-2xl border border-tinta/10 bg-white shadow-2xl shadow-tinta/20">
          <p className="noche px-4 py-3">
            <strong className="block truncate text-sm font-extrabold">{persona.nombre}</strong>
            <span className="block truncate text-xs text-white/80">
              @{persona.alias} · {persona.rol}
            </span>
          </p>
          <div className="escalonado p-1.5">
            {ENLACES.map(({ texto, to, icono: Icono, acento }) => (
              <Link key={to} to={to} onClick={cerrar} className={`${FILA} ${acento}`}>
                <span className={ICONO}>
                  <Icono aria-hidden="true" />
                </span>
                {texto}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                cerrar();
                window.dispatchEvent(new Event(INICIAR_RECORRIDO));
              }}
              className={`${FILA} acento-verde`}
            >
              <span className={ICONO}>
                <Compass aria-hidden="true" />
              </span>
              Repetir el recorrido
            </button>
            <button
              type="button"
              onClick={onSalir}
              className={`${FILA} acento-petroleo mt-1 border-t border-tinta/10 text-rose-700`}
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-rose-600 text-white">
                <LogOut className="size-4" aria-hidden="true" />
              </span>
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
