import { Fragment } from 'react';
import { Check, Lock, Minus } from 'lucide-react';
import { asignarPermisoRolApi, quitarPermisoRolApi } from '../../features/panel/panelApi.js';
import { EmptyState } from '../ui/Feedback.jsx';
import { agruparPorRecurso, esPermisoEsencial, nombrePermiso, nombreRecurso, nombreRol } from './etiquetas.js';
import { useAccion } from '../../hooks/useAccion.js';

function Casilla({ rol, permiso, tiene, bloqueada, disabled, onClick }) {
  const Icono = bloqueada ? Lock : tiene ? Check : Minus;
  const estado = tiene ? 'permitido' : 'sin permiso';
  return (
    <button
      type="button"
      aria-pressed={tiene}
      aria-label={`${nombreRol(rol.nombre)}, ${nombrePermiso(permiso)}: ${estado}`}
      title={bloqueada ? 'Administración siempre conserva este permiso' : undefined}
      disabled={disabled || bloqueada}
      onClick={onClick}
      className={`mx-auto flex h-8 w-12 max-sm:w-9 items-center justify-center rounded-lg transition duration-200 enabled:hover:scale-110 disabled:cursor-default ${tiene ? 'bg-verde text-tinta shadow-sm' : 'bg-tinta/5 text-tinta/40 enabled:hover:bg-ambar/40 enabled:hover:text-tinta'}`}
    >
      <Icono className="size-4" strokeWidth={tiene ? 3 : 2} aria-hidden="true" />
    </button>
  );
}

/** Permisos en filas y roles en columnas. Al pulsar un cruce se da o se quita el permiso. */
export function MatrizPermisos({ roles, permisos, editable }) {
  const [ocupado, ejecutar] = useAccion([['admin-roles'], ['admin-historial-permisos']]);

  if (permisos.length === 0 || roles.length === 0) {
    return (
      <EmptyState title="Sin coincidencias" description="Prueba con otra búsqueda." />
    );
  }

  const alternar = (rol, permiso, tiene) =>
    ejecutar(() => (tiene ? quitarPermisoRolApi : asignarPermisoRolApi)(rol.rolId, permiso.permisoId), { exito: [`${nombreRol(rol.nombre)}: permiso ${tiene ? 'quitado' : 'asignado'}`, nombrePermiso(permiso)] });

  return (
    <section className="animate-aparecer overflow-hidden rounded-2xl border border-b-[3px] border-tinta/10 border-b-(--acento) bg-white shadow-sm">
      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-20 bg-petroleo text-white shadow-md">
            <tr>
              <th scope="col" className="px-4 py-3 text-left max-sm:px-2.5 text-xs font-extrabold">
                Permiso
              </th>
              {roles.map((rol) => (
                <th key={rol.rolId} scope="col" className="px-3 py-2.5 text-center max-sm:px-1">
                  <span className="block text-xs font-extrabold max-sm:text-[10px] sm:whitespace-nowrap">
                    {nombreRol(rol.nombre)}
                  </span>
                  <span className="text-[11px] font-medium text-white/80 tabular-nums">
                    {rol.permisos.length} <span className="max-sm:sr-only">permisos</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {agruparPorRecurso(permisos).map(([recurso, lista]) => (
              <Fragment key={recurso}>
                <tr className="bg-(--acento)/10">
                  <th
                    scope="colgroup"
                    colSpan={roles.length + 1}
                    className="px-4 py-1.5 text-left text-xs font-extrabold text-(--acento-texto)"
                  >
                    {nombreRecurso(recurso)}
                  </th>
                </tr>
                {lista.map((permiso) => (
                  <tr
                    key={permiso.permisoId}
                    className="border-b border-tinta/5 transition-colors hover:bg-ambar/10"
                  >
                    <th scope="row" className="px-4 py-2 text-left font-semibold max-sm:px-2.5 max-sm:text-xs">
                      {nombrePermiso(permiso)}
                      {!permiso.estaActivo && (
                        <span className="ml-2 text-xs font-bold text-rose-700">Desactivado</span>
                      )}
                    </th>
                    {roles.map((rol) => {
                      const tiene = rol.permisos.some((p) => p.permisoId === permiso.permisoId);
                      return (
                        <td key={rol.rolId} className="px-3 py-1.5 max-sm:px-1">
                          <Casilla
                            rol={rol}
                            permiso={permiso}
                            tiene={tiene}
                            bloqueada={
                              tiene && rol.nombre === 'ADMINISTRADOR' && esPermisoEsencial(permiso)
                            }
                            disabled={!editable || ocupado}
                            onClick={() => alternar(rol, permiso, tiene)}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <p className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-tinta/10 bg-nube px-4 py-2.5 text-xs text-tinta/75">
        <span className="flex items-center gap-1.5">
          <Check className="size-4 rounded bg-verde p-0.5 text-tinta" /> Permitido
        </span>
        <span className="flex items-center gap-1.5">
          <Minus className="size-4 rounded bg-tinta/10 p-0.5" /> Sin permiso
        </span>
        <span className="flex items-center gap-1.5">
          <Lock className="size-4 rounded bg-verde p-0.5 text-tinta" /> Fijo
        </span>
        {editable && <span className="ml-auto">Pulsa un cruce para cambiarlo.</span>}
      </p>
    </section>
  );
}
