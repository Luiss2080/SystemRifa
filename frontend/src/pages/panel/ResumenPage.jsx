import { useMemo } from 'react';
import { BarChart3, FilePlus2, Gift, Ticket } from 'lucide-react';
import { Boli } from '../../components/asistente/Boli.jsx';
import { Accesos } from '../../components/panel/Accesos.jsx';
import { ResumenAdmin } from '../../components/panel/ResumenAdmin.jsx';
import { ResumenOrganizador } from '../../components/panel/ResumenOrganizador.jsx';
import { ResumenParticipante } from '../../components/panel/ResumenParticipante.jsx';
import { Chispas, Franja } from '../../components/ui/Adornos.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { seccionesPara } from '../../datos/menuPanel.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { resolverAccesoRol } from '../../features/auth/roleAccess.js';
import { useContadores } from '../../hooks/useContadores.js';

const VISTAS = {
  ADMINISTRADOR: {
    sobre: 'Centro de administración',
    texto: 'Revisa solicitudes, verifica pagos y sigue la recaudación de cada causa.',
    acciones: [
      { texto: 'Verificar pagos', to: '/admin/pagos', icono: Ticket },
      { texto: 'Ver reportes', to: '/admin/reportes', icono: BarChart3 },
    ],
    Contenido: ResumenAdmin,
  },
  ORGANIZADOR: {
    sobre: 'Tus campañas',
    texto: 'Sigue la venta de tus rifas, carga premios y realiza los sorteos.',
    acciones: [
      { texto: 'Gestionar mis rifas', to: '/organizador/rifas', icono: Gift },
      { texto: 'Nueva solicitud', to: '/solicitudes/nueva', icono: FilePlus2 },
    ],
    Contenido: ResumenOrganizador,
  },
  PARTICIPANTE: {
    sobre: 'Tu espacio',
    texto: 'Mira tus números, completa tus pagos y descubre nuevas rifas.',
    acciones: [
      { texto: 'Elegir números', to: '/explorar', icono: Gift },
      { texto: 'Mis tickets', to: '/mis-tickets', icono: Ticket },
    ],
    Contenido: ResumenParticipante,
  },
};

function saludo() {
  const hora = Number(
    new Date().toLocaleString('en-US', { timeZone: 'America/La_Paz', hour: 'numeric', hourCycle: 'h23' })
  );
  if (hora < 12) return 'Buenos días';
  return hora < 19 ? 'Buenas tardes' : 'Buenas noches';
}

/** Página de inicio del panel, según el rol. */
export function ResumenPage() {
  const auth = useAuth();
  const { esAdmin, tieneAlgunPermiso, usuario } = auth;
  const contadores = useContadores();
  const secciones = useMemo(
    () => seccionesPara({ esAdmin, tieneAlgunPermiso }),
    [esAdmin, tieneAlgunPermiso]
  );
  const { rolPrincipal } = resolverAccesoRol(auth);
  const { sobre, texto, acciones, Contenido } =
    rolPrincipal === 'ADMINISTRADOR' && !esAdmin ? VISTAS.PARTICIPANTE : VISTAS[rolPrincipal];
  const pendientes = contadores.solicitudes + contadores.pagos + contadores.consultas;

  return (
    <>
      <section className="noche relative isolate animate-aparecer overflow-hidden rounded-3xl p-5 shadow-lg shadow-tinta/20 sm:px-7 sm:py-6">
        <Chispas />
        <Franja className="absolute inset-x-0 bottom-0" />
        <div className="flex items-center gap-5">
          <span className="shrink-0 animate-flotar max-sm:hidden">
            <Boli className="size-28 drop-shadow-xl" saluda />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-extrabold tracking-widest text-ambar uppercase">{sobre}</p>
            <h1 className="mt-1 font-titulo text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
              {saludo()}, <span className="text-ambar">{usuario?.nombres?.split(' ')[0]}</span>
            </h1>
            <p className="mt-1 text-sm text-white/85">{texto}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {acciones.map(({ texto: nombre, to, icono: Icono }, i) => (
                <Button key={to} to={to} size="sm" variant={i ? 'secondary' : 'amber'}>
                  <Icono /> {nombre}
                </Button>
              ))}
            </div>
          </div>
          {pendientes > 0 && (
            <p className="shrink-0 animate-brotar rounded-2xl bg-white px-5 py-3 text-center text-tinta shadow-xl max-md:hidden">
              <strong className="block font-titulo text-4xl leading-none font-extrabold tabular-nums">
                {pendientes}
              </strong>
              <span className="text-xs font-bold text-tinta/70">
                {pendientes === 1 ? 'caso por atender' : 'casos por atender'}
              </span>
            </p>
          )}
        </div>
      </section>
      <Accesos secciones={secciones} contadores={contadores} />
      <Contenido />
    </>
  );
}
