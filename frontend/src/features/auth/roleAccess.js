/** Permisos que dan acceso a los módulos de administración. */
const PERMISOS_ADMIN = [
  ['solicitudes', 'revisar'],
  ['pagos', 'verificar'],
  ['causas', 'crud'],
  ['usuarios', 'leer'],
  ['roles', 'administrar'],
  ['permisos', 'administrar'],
  ['plantillas', 'administrar'],
];

const PERMISOS_ORGANIZADOR = [
  ['rifas', 'administrar'],
  ['premios', 'crud'],
  ['sorteos', 'realizar'],
  ['ganadores', 'publicar'],
];

/** Rol con el que se muestra el panel. */
export function resolverAccesoRol({ autenticado, esAdmin, esOrganizador, tieneAlgunPermiso }) {
  if (!autenticado) return { rolPrincipal: 'INVITADO' };
  if (esAdmin || tieneAlgunPermiso(PERMISOS_ADMIN)) return { rolPrincipal: 'ADMINISTRADOR' };
  if (esOrganizador || tieneAlgunPermiso(PERMISOS_ORGANIZADOR)) return { rolPrincipal: 'ORGANIZADOR' };
  return { rolPrincipal: 'PARTICIPANTE' };
}
