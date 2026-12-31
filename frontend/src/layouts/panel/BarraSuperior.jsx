import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Plus, Ticket } from 'lucide-react';
import { colorPanel } from '../../components/panel/colores.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { Avisos } from './Avisos.jsx';
import { Buscador } from './Buscador.jsx';
import { MenuCuenta } from './MenuCuenta.jsx';

/** Accesos directos en orden de importancia; se muestran los dos primeros que la persona tenga. */
const RAPIDOS = ['/admin/pagos', '/admin/reportes', '/organizador/rifas', '/organizador/participantes', '/mis-tickets', '/mis-pagos'];

const FORMATO = { timeZone: 'America/La_Paz' };

function useReloj() {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setAhora(new Date()), 10_000);
    return () => clearInterval(id);
  }, []);
  return {
    dia: ahora.toLocaleDateString('es-BO', { ...FORMATO, weekday: 'short', day: 'numeric', month: 'short' }),
    hora: ahora.toLocaleTimeString('es-BO', { ...FORMATO, hour: '2-digit', minute: '2-digit', hour12: false }),
  };
}

export function BarraSuperior({ modulo, secciones, contadores, persona, onAbrirMenu, onSalir }) {
  const { tienePermiso } = useAuth();
  const { dia, hora } = useReloj();
  const color = colorPanel(modulo.color);
  const Icono = modulo.icono;
  const modulos = secciones.flatMap((s) => s.modulos);
  const rapidos = RAPIDOS.map((ruta) => modulos.find(({ to }) => to === ruta))
    .filter(Boolean)
    .slice(0, 2);
  const accion = tienePermiso('solicitudes', 'crear')
    ? { texto: 'Nueva rifa', to: '/solicitudes/nueva', icono: Plus }
    : { texto: 'Ver rifas', to: '/explorar', icono: Ticket };

  return (
    <header className="sticky top-0 z-20 px-3 pt-2.5 lg:px-4 print:hidden">
      <div className="relative flex h-15 items-center justify-between gap-3 rounded-2xl border border-tinta/10 bg-white/95 px-3 shadow-sm backdrop-blur-md sm:px-4">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-linear-to-r before:from-verde before:via-ambar before:to-petroleo"
        />
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onAbrirMenu}
            aria-label="Abrir menú"
            className="rounded-xl border border-tinta/15 p-2 text-tinta/75 hover:bg-tinta/5 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-xl max-sm:hidden ${color.icono}`}
          >
            <Icono className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-titulo text-sm leading-tight font-extrabold whitespace-nowrap max-sm:hidden">
              Panel de control
            </p>
            <p
              className={`w-fit max-w-full truncate rounded-full px-2.5 py-0.5 text-[11px] font-bold max-sm:px-2 max-sm:text-xs ${color.suave}`}
            >
              {modulo.texto}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span data-guia="buscador">
            <Buscador secciones={secciones} />
          </span>
          {rapidos.map(({ texto, to, icono: Rapido, contador }) => (
            <Link
              key={to}
              to={to}
              className="relative flex h-9 items-center gap-1.5 rounded-full border border-tinta/15 px-3 text-xs font-bold whitespace-nowrap transition hover:-translate-y-0.5 hover:border-petroleo hover:bg-nube max-xl:hidden"
            >
              <Rapido className="size-4 text-petroleo" aria-hidden="true" /> {texto}
              {!!contadores[contador] && (
                <span className="rounded-full bg-ambar px-1.5 text-[11px] font-extrabold tabular-nums">
                  {contadores[contador]}
                </span>
              )}
            </Link>
          ))}
          <Link
            to={accion.to}
            data-guia="accion"
            className="flex h-9 items-center gap-1.5 rounded-full bg-ambar px-3 text-xs font-extrabold text-tinta shadow-sm shadow-tinta/15 transition hover:-translate-y-0.5 hover:brightness-110 sm:px-4"
          >
            <accion.icono className="size-4" aria-hidden="true" />
            <span className="max-sm:sr-only">{accion.texto}</span>
          </Link>
          <span className="hidden items-center gap-2 rounded-full border border-tinta/10 bg-nube px-3 py-2 text-xs font-medium whitespace-nowrap xl:flex">
            <span
              className="size-2 animate-latido rounded-full bg-verde [--latido:var(--color-verde)]"
              aria-hidden="true"
            />
            {dia} <strong className="tabular-nums">{hora}</strong>
          </span>
          <span data-guia="avisos">
            <Avisos cantidad={contadores.avisos} avisos={contadores.ultimosAvisos} />
          </span>
          <MenuCuenta persona={persona} onSalir={onSalir} />
        </div>
      </div>
    </header>
  );
}
