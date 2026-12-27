import { useQuery } from '@tanstack/react-query';
import { Check, KeyRound, Mail, Phone, Plus, ShieldCheck } from 'lucide-react';
import {
  asignarPermisoUsuarioApi,
  asignarRolUsuarioApi,
  getPermisosApi,
  getRolesApi,
  getUsuarioDetalleApi,
  quitarPermisoUsuarioApi,
  quitarRolUsuarioApi,
} from '../../features/panel/panelApi.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { Avatar } from '../ui/Avatar.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { ErrorState, Spinner } from '../ui/Feedback.jsx';
import { Modal } from '../ui/Modal.jsx';
import { agruparPorRecurso, clavePermiso, nombrePermiso, nombreRecurso, nombreRol } from './etiquetas.js';
import { useAccion } from '../../hooks/useAccion.js';

const OPCION =
  'flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-60';

function Opcion({ activa, heredada, texto, ...props }) {
  const Icono = activa || heredada ? Check : Plus;
  const color = activa
    ? 'border-verde bg-verde text-tinta'
    : heredada
      ? 'border-verde/40 bg-verde/10 text-verde-oscuro'
      : 'border-tinta/15 bg-white text-tinta/75 hover:border-verde';
  return (
    <button type="button" aria-pressed={activa} className={`${OPCION} ${color}`} {...props}>
      <Icono className="size-3.5 shrink-0" aria-hidden="true" />
      {texto}
    </button>
  );
}

/** Ficha de una cuenta: sus roles y los permisos dados solo a ella. */
export function UsuarioAccesosModal({ usuario, onClose }) {
  const { tienePermiso } = useAuth();
  const puedeRoles = tienePermiso('roles', 'administrar');
  const puedePermisos = tienePermiso('permisos', 'administrar');
  const [ocupado, ejecutar] = useAccion([['admin-usuario-detalle'], ['admin-usuarios'], ['admin-roles']]);

  const detalle = useQuery({
    queryKey: ['admin-usuario-detalle', usuario.usuarioId],
    queryFn: () => getUsuarioDetalleApi(usuario.usuarioId),
  });
  const { data: roles } = useQuery({
    queryKey: ['admin-roles'],
    queryFn: getRolesApi,
    enabled: puedeRoles,
  });
  const { data: permisos } = useQuery({
    queryKey: ['admin-permisos'],
    queryFn: () => getPermisosApi(),
    enabled: puedePermisos,
  });

  const id = usuario.usuarioId;
  const suyos = new Set(detalle.data?.roles.map((r) => r.rolId));
  const directos = new Set(detalle.data?.permisosDirectos.map((p) => p.clave));
  const efectivos = new Set(detalle.data?.permisosEfectivos);

  const alternarRol = ({ rolId, nombre }, tiene) =>
    ejecutar(() => (tiene ? quitarRolUsuarioApi(id, rolId) : asignarRolUsuarioApi(id, rolId)), { exito: [`Rol ${tiene ? 'quitado' : 'asignado'}: ${nombreRol(nombre)}`] });
  const alternarPermiso = (permiso, tiene) =>
    ejecutar(() =>
        (tiene ? quitarPermisoUsuarioApi : asignarPermisoUsuarioApi)(id, permiso.permisoId), { exito: [`Permiso ${tiene ? 'quitado' : 'asignado'}`, nombrePermiso(permiso)] });

  return (
    <Modal
      open
      onClose={onClose}
      icon={ShieldCheck}
      badge="Accesos de la cuenta"
      title={`${usuario.nombres} ${usuario.apellidos}`}
      description={`@${usuario.alias}`}
      footer={
        <Button size="sm" onClick={onClose}>
          Listo
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-[15rem_1fr]">
        <aside className="flex self-start md:sticky md:top-0 flex-col items-center gap-3 rounded-2xl bg-nube p-4 text-center">
          <Avatar nombre={`${usuario.nombres} ${usuario.apellidos}`} size="lg" />
          <Badge color={usuario.activo ? 'emerald' : 'slate'}>
            {usuario.activo ? 'Cuenta activa' : 'Cuenta desactivada'}
          </Badge>
          <p className="flex items-center gap-1.5 text-xs break-all">
            <Mail className="size-3.5 shrink-0" /> {usuario.email}
          </p>
          <p className="flex items-center gap-1.5 text-xs">
            <Phone className="size-3.5" /> {usuario.telefono || 'Sin teléfono'}
          </p>
          <p className="w-full rounded-xl bg-white py-2.5 text-xs text-tinta/70 shadow-sm">
            <strong className="block font-titulo text-2xl text-tinta tabular-nums">
              {efectivos.size}
            </strong>
            permisos en total
          </p>
        </aside>

        {detalle.isPending && <Spinner className="m-auto my-16" />}
        {detalle.isError && <ErrorState onRetry={detalle.refetch} />}
        {detalle.isSuccess && (
          <div className="space-y-4">
            <section>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-extrabold">
                <ShieldCheck className="size-4 text-petroleo" /> Roles
              </h4>
              <div className="grid gap-2 sm:grid-cols-3">
                {puedeRoles
                  ? roles?.items.map((rol) => (
                      <Opcion
                        key={rol.rolId}
                        activa={suyos.has(rol.rolId)}
                        texto={nombreRol(rol.nombre)}
                        disabled={ocupado}
                        onClick={() => alternarRol(rol, suyos.has(rol.rolId))}
                      />
                    ))
                  : detalle.data.roles.map((rol) => (
                      <Badge key={rol.rolId} color="teal">
                        {nombreRol(rol.nombre)}
                      </Badge>
                    ))}
              </div>
            </section>
            {puedePermisos && permisos && (
              <section>
                <h4 className="flex items-center gap-1.5 text-sm font-extrabold">
                  <KeyRound className="size-4 text-petroleo" /> Permisos solo para esta cuenta
                </h4>
                <p className="mb-2 text-xs text-tinta/65">
                  En verde claro, los que ya tiene por su rol.
                </p>
                <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
                  {agruparPorRecurso(permisos.items).map(([recurso, lista]) => (
                    <div key={recurso} className="space-y-1.5">
                      <p className="text-xs font-bold text-tinta/70">{nombreRecurso(recurso)}</p>
                      {lista.map((permiso) => {
                        const clave = clavePermiso(permiso);
                        return (
                          <Opcion
                            key={clave}
                            activa={directos.has(clave)}
                            heredada={efectivos.has(clave)}
                            texto={nombrePermiso(permiso)}
                            disabled={ocupado}
                            onClick={() => alternarPermiso(permiso, directos.has(clave))}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
