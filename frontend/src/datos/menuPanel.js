import {
  Award,
  BarChart3,
  Bell,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  CreditCard,
  FilePlus2,
  FolderKanban,
  Gift,
  Heart,
  HeartHandshake,
  History,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Mail,
  Megaphone,
  MessageSquareText,
  MessageCircleHeart,
  Newspaper,
  PackageCheck,
  Settings2,
  ShieldCheck,
  Store,
  Ticket,
  Tickets,
  Trophy,
  UserRound,
  Users,
  Wallet,
} from 'lucide-react';

const GESTION_RIFAS = [
  ['rifas', 'administrar'],
  ['premios', 'crud'],
  ['sorteos', 'realizar'],
  ['ganadores', 'publicar'],
];

/**
 * Módulos del panel por categoría. `permiso` es una lista de pares recurso y acción; basta uno.
 * `contador` nombra una cifra de `useContadores`; `urgente` la pinta en ámbar.
 */
const SECCIONES = [
  {
    id: 'inicio',
    titulo: 'Inicio',
    subtitulo: 'Vista general',
    icono: LayoutDashboard,
    color: 'petroleo',
    modulos: [{ texto: 'Resumen', to: '/panel', icono: LayoutDashboard, detalle: 'Tu actividad de un vistazo' }],
  },
  {
    id: 'operaciones',
    titulo: 'Operaciones',
    subtitulo: 'Revisión y cobros',
    icono: Wallet,
    color: 'ambar',
    modulos: [
      { texto: 'Solicitudes', to: '/admin/solicitudes', icono: ClipboardList, detalle: 'Revisar y aprobar campañas', permiso: [['solicitudes', 'revisar']], contador: 'solicitudes', urgente: true },
      { texto: 'Pagos', to: '/admin/pagos', icono: CheckSquare, detalle: 'Verificar comprobantes', permiso: [['pagos', 'verificar']], contador: 'pagos', urgente: true },
      { texto: 'Todas las rifas', to: '/admin/rifas', icono: Tickets, detalle: 'Campañas de cada organizador', soloAdmin: true },
      { texto: 'Mensajes de apoyo', to: '/admin/apoyos', icono: MessageCircleHeart, detalle: 'Publicar u ocultar', permiso: [['apoyos', 'moderar']], contador: 'apoyos', urgente: true },
      { texto: 'Consultas', to: '/admin/consultas', icono: MessageSquareText, detalle: 'Mensajes de contacto', permiso: [['consultas', 'atender']], contador: 'consultas', urgente: true },
      { texto: 'Causas', to: '/admin/causas', icono: HeartHandshake, detalle: 'Beneficiarios y metas', permiso: [['causas', 'crud']] },
      { texto: 'Reportes', to: '/admin/reportes', icono: BarChart3, detalle: 'Recaudación y avance', soloAdmin: true },
    ],
  },
  {
    id: 'campanas',
    titulo: 'Campañas',
    subtitulo: 'Tus rifas',
    icono: Megaphone,
    color: 'verde',
    modulos: [
      { texto: 'Mis rifas', to: '/organizador/rifas', icono: Gift, detalle: 'Premios, números y sorteo', permiso: GESTION_RIFAS },
      { texto: 'Participantes', to: '/organizador/participantes', icono: Users, detalle: 'Quiénes compraron y reservaron', permiso: [['rifas', 'administrar']] },
      { texto: 'Calendario', to: '/panel/calendario', icono: CalendarDays, detalle: 'Inicios, cierres y sorteos', permiso: [['rifas', 'administrar']] },
      { texto: 'Entregas', to: '/admin/entregas', icono: PackageCheck, detalle: 'Premios por entregar', permiso: [['ganadores', 'publicar']], contador: 'entregas', urgente: true },
      { texto: 'Novedades', to: '/panel/novedades', icono: Newspaper, detalle: 'Avances y evidencias', permiso: [['novedades', 'publicar']] },
      { texto: 'Nueva solicitud', to: '/solicitudes/nueva', icono: FilePlus2, detalle: 'Proponer una rifa', permiso: [['solicitudes', 'crear']] },
      { texto: 'Mis solicitudes', to: '/solicitudes/mias', icono: FolderKanban, detalle: 'Estado de tus propuestas', permiso: [['solicitudes', 'crear']] },
    ],
  },
  {
    id: 'sistema',
    titulo: 'Sistema',
    subtitulo: 'Accesos y registro',
    icono: ShieldCheck,
    color: 'petroleo',
    modulos: [
      { texto: 'Usuarios', to: '/admin/usuarios', icono: Users, detalle: 'Cuentas y accesos', permiso: [['usuarios', 'leer']] },
      { texto: 'Roles y permisos', to: '/admin/roles', icono: KeyRound, detalle: 'Qué puede hacer cada rol', permiso: [['roles', 'administrar'], ['permisos', 'administrar']] },
      { texto: 'Plantillas', to: '/admin/plantillas', icono: Mail, detalle: 'Textos de los avisos', permiso: [['plantillas', 'administrar']] },
      { texto: 'Ajustes', to: '/admin/ajustes', icono: Settings2, detalle: 'Cobro, contacto y anuncio', permiso: [['ajustes', 'administrar']] },
      { texto: 'Auditoría', to: '/admin/auditoria', icono: History, detalle: 'Historial de acciones', soloAdmin: true },
    ],
  },
  {
    id: 'participar',
    titulo: 'Participar',
    subtitulo: 'Rifas y números',
    icono: Ticket,
    color: 'ambar',
    modulos: [
      { texto: 'Catálogo', to: '/explorar', icono: Store, detalle: 'Rifas abiertas' },
      { texto: 'Mis tickets', to: '/mis-tickets', icono: Ticket, detalle: 'Reservas y números', permiso: [['tickets', 'comprar']] },
      { texto: 'Mis pagos', to: '/mis-pagos', icono: CreditCard, detalle: 'Comprobantes enviados', permiso: [['pagos', 'registrar']] },
      { texto: 'Mis favoritas', to: '/mis-favoritas', icono: Heart, detalle: 'Rifas que guardaste', contador: 'favoritas' },
      { texto: 'Mis logros', to: '/mis-logros', icono: Award, detalle: 'Insignias y nivel solidario' },
      { texto: 'Sorteos', to: '/sorteos', icono: Trophy, detalle: 'Resultados públicos' },
    ],
  },
  {
    id: 'cuenta',
    titulo: 'Mi cuenta',
    subtitulo: 'Datos y avisos',
    icono: UserRound,
    color: 'verde',
    modulos: [
      { texto: 'Notificaciones', to: '/notificaciones', icono: Bell, detalle: 'Avisos del sistema', contador: 'avisos' },
      { texto: 'Mi perfil', to: '/perfil', icono: UserRound, detalle: 'Datos y contraseña' },
      { texto: 'Ayuda', to: '/ayuda', icono: LifeBuoy, detalle: 'Guías, atajos y consultas' },
    ],
  },
];

/** Secciones que puede ver la persona, sin las que quedan vacías. */
export function seccionesPara({ esAdmin, tieneAlgunPermiso }) {
  return SECCIONES.map((seccion) => ({
    ...seccion,
    modulos: seccion.modulos.filter(({ permiso, soloAdmin }) =>
      soloAdmin ? esAdmin : !permiso || tieneAlgunPermiso(permiso)
    ),
  })).filter(({ modulos }) => modulos.length > 0);
}

const OTRAS = { texto: 'Rifas Solidarias', icono: Gift, color: 'verde', seccion: 'Web' };

/** Páginas de la web que no están en el menú del panel. */
const TITULOS_WEB = {
  '/calendario': 'Calendario de rifas',
  '/premios': 'Premios en juego',
  '/verificar': 'Verificar un boleto',
  '/legales': 'Centro legal',
  '/causas': 'Causas solidarias',
  '/novedades': 'Novedades de las causas',
  '/garantias': 'Garantías',
  '/como-funciona': 'Cómo funciona',
  '/preguntas-frecuentes': 'Preguntas frecuentes',
  '/contacto': 'Contacto',
  '/organizar': 'Organizar una rifa',
  '/403': 'Acceso restringido',
};

/** Módulo que corresponde a una ruta, con el nombre y color de su sección. */
export function moduloDe(ruta) {
  const candidatos = SECCIONES.flatMap(({ titulo, subtitulo, color, modulos }) =>
    modulos.map((m) => ({ ...m, seccion: titulo, tema: subtitulo, color }))
  ).filter(({ to }) => ruta === to || ruta.startsWith(`${to}/`));
  if (ruta.startsWith('/causas/')) return { ...OTRAS, texto: 'Causa solidaria' };
  if (ruta.startsWith('/rifas/')) {
    const texto = ruta.endsWith('/resultado') ? 'Resultado del sorteo' : 'Detalle de la rifa';
    return { ...moduloDe('/explorar'), texto };
  }
  return (
    candidatos.sort((a, b) => b.to.length - a.to.length)[0] || {
      ...OTRAS,
      texto: TITULOS_WEB[ruta] || OTRAS.texto,
    }
  );
}
