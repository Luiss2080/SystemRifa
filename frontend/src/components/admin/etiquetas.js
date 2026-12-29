/** Nombres legibles de lo que la API guarda en código. */
const ROLES = {
  ADMINISTRADOR: 'Administración',
  ORGANIZADOR: 'Organización',
  PARTICIPANTE: 'Participante',
};

const RECURSOS = {
  usuarios: 'Usuarios',
  roles: 'Roles',
  permisos: 'Permisos',
  causas: 'Causas',
  solicitudes: 'Solicitudes',
  rifas: 'Rifas',
  premios: 'Premios',
  tickets: 'Tickets',
  pagos: 'Pagos',
  sorteos: 'Sorteos',
  ganadores: 'Ganadores',
  reportes: 'Reportes',
  notificaciones: 'Avisos',
  plantillas: 'Plantillas',
  apoyos: 'Mensajes de apoyo',
  consultas: 'Consultas',
  ajustes: 'Ajustes',
};

export const ENTIDADES = {
  pago: 'Pago',
  rifa: 'Rifa',
  rifa_solicitada: 'Solicitud',
  premio: 'Premio',
  ticket: 'Ticket',
  usuario: 'Usuario',
  mensaje_apoyo: 'Mensaje de apoyo',
  novedad: 'Novedad',
  consulta: 'Consulta',
  ajuste: 'Ajuste',
};

/** Acción registrada: nombre y color de su insignia. */
export const ACCIONES = {
  CONFIRMAR_PAGO: ['Pago confirmado', 'emerald'],
  RECHAZAR_PAGO: ['Pago rechazado', 'rose'],
  APROBAR_SOLICITUD: ['Solicitud aprobada', 'emerald'],
  CAMBIO_ESTADO_SOLICITUD: ['Solicitud actualizada', 'amber'],
  EXTENDER_RIFA: ['Rifa extendida', 'amber'],
  REALIZAR_SORTEO: ['Sorteo realizado', 'teal'],
  FINALIZAR_RIFA_SIN_VENTAS: ['Rifa cerrada sin ventas', 'slate'],
  REGISTRAR_ENTREGA_PREMIO: ['Entrega de premio', 'emerald'],
  MODERAR_APOYO: ['Mensaje revisado', 'teal'],
  ANULAR_TICKET: ['Ticket anulado', 'rose'],
  CREAR_NOVEDAD: ['Novedad creada', 'emerald'],
  EDITAR_NOVEDAD: ['Novedad editada', 'amber'],
  PUBLICAR_NOVEDAD: ['Novedad publicada', 'emerald'],
  OCULTAR_NOVEDAD: ['Novedad oculta', 'slate'],
  ELIMINAR_NOVEDAD: ['Novedad eliminada', 'rose'],
  ACTIVAR_USUARIO: ['Cuenta activada', 'emerald'],
  RESTABLECER_PASSWORD: ['Contraseña restablecida', 'amber'],
  ATENDER_CONSULTA: ['Consulta atendida', 'teal'],
  ACTUALIZAR_AJUSTE: ['Ajuste guardado', 'amber'],
  RESTABLECER_AJUSTE: ['Ajuste restablecido', 'slate'],
  DESACTIVAR_USUARIO: ['Cuenta desactivada', 'rose'],
};

export const OPERACIONES = {
  ASIGNAR_ROL: ['Rol asignado', 'emerald'],
  QUITAR_ROL: ['Rol quitado', 'rose'],
  ASIGNAR_PERMISO_ROL: ['Permiso dado a un rol', 'emerald'],
  QUITAR_PERMISO_ROL: ['Permiso quitado a un rol', 'rose'],
  ASIGNAR_PERMISO_USUARIO: ['Permiso dado a una cuenta', 'emerald'],
  QUITAR_PERMISO_USUARIO: ['Permiso quitado a una cuenta', 'rose'],
};

export const ROLES_SISTEMA = Object.keys(ROLES);

/** «fechaFinNueva» o «MI_ROL» pasan a «Fecha fin nueva» y «Mi rol». */
export function legible(codigo) {
  const texto = String(codigo ?? '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Nombres completos: los guardados son abreviados y pierden sentido fuera de su módulo. */
const PERMISOS = {
  'usuarios:leer': 'Ver cuentas',
  'usuarios:administrar': 'Activar o desactivar cuentas',
  'roles:administrar': 'Crear roles y asignarlos',
  'permisos:administrar': 'Dar o quitar permisos',
  'rifas:leer': 'Ver sus rifas por dentro',
  'rifas:administrar': 'Extender o cerrar rifas y anular tickets',
  'solicitudes:revisar': 'Revisar y aprobar solicitudes',
  'premios:crud': 'Crear, editar y desactivar premios',
  'reportes:leer': 'Ver reportes y auditoría',
  'notificaciones:leer': 'Ver sus avisos',
};

export const nombrePermiso = (permiso) => PERMISOS[clavePermiso(permiso)] || permiso.nombre;
export const nombreRol = (rol) => ROLES[rol] || legible(rol);
export const nombreRecurso = (recurso) => RECURSOS[recurso] || legible(recurso);
export const nombreEntidad = (entidad) => ENTIDADES[entidad] || legible(entidad);
export const clavePermiso = ({ recurso, accion }) => `${recurso}:${accion}`;

/** Sin estos permisos en administración nadie podría volver a dar accesos. */
export const esPermisoEsencial = (permiso) =>
  ['permisos:administrar', 'roles:administrar'].includes(clavePermiso(permiso));

export function agruparPorRecurso(permisos) {
  const grupos = new Map();
  for (const permiso of permisos) {
    grupos.set(permiso.recurso, [...(grupos.get(permiso.recurso) || []), permiso]);
  }
  return [...grupos];
}
