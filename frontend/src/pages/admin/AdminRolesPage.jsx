import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FileText, Grid3x3, History, KeyRound, Layers, Plus, Power, Settings2, ShieldCheck, Trash2, Users } from 'lucide-react';
import { agruparPorRecurso, esPermisoEsencial, nombrePermiso, nombreRecurso, nombreRol, ROLES_SISTEMA } from '../../components/admin/etiquetas.js';
import { HistorialPermisos } from '../../components/admin/HistorialPermisos.jsx';
import { Interruptor } from '../../components/admin/Interruptor.jsx';
import { MatrizPermisos } from '../../components/admin/MatrizPermisos.jsx';
import { RolModal } from '../../components/admin/RolModal.jsx';
import { useAccion } from '../../components/admin/useAccion.js';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { Fichas } from '../../components/ui/Fichas.jsx';
import { ConfirmModal } from '../../components/ui/Modal.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import {
  actualizarPermisoApi,
  eliminarRolApi,
  getPermisosApi,
  getRolesApi,
} from '../../features/panel/panelApi.js';
import { sinTildes } from '../../utils/format.js';

const esDelSistema = ({ nombre }) => ROLES_SISTEMA.includes(nombre);
const SIN_ITEMS = [];

export function AdminRolesPage() {
  const { tienePermiso } = useAuth();
  const puedeRoles = tienePermiso('roles', 'administrar');
  const puedePermisos = tienePermiso('permisos', 'administrar');
  const [vista, setVista] = useState(puedeRoles ? 'matriz' : 'permisos');
  const [texto, setTexto] = useState('');
  const [modulo, setModulo] = useState('');
  const [creando, setCreando] = useState(false);
  const [aEliminar, setAEliminar] = useState(null);
  const { ejecutar, ocupado } = useAccion('admin-roles', 'admin-permisos');

  const consultaRoles = useQuery({
    queryKey: ['admin-roles'],
    queryFn: getRolesApi,
    enabled: puedeRoles,
  });
  const consultaPermisos = useQuery({
    queryKey: ['admin-permisos'],
    queryFn: () => getPermisosApi(),
    enabled: puedePermisos,
  });
  const roles = consultaRoles.data?.items ?? SIN_ITEMS;
  // Sin acceso al catálogo, la matriz se arma con los permisos que ya tienen los roles.
  const permisos =
    consultaPermisos.data?.items ??
    [...new Map(roles.flatMap((r) => r.permisos).map((p) => [p.permisoId, p])).values()];

  const buscado = sinTildes(texto);
  const permisosVisibles = permisos.filter(
    (p) =>
      sinTildes(`${nombrePermiso(p)} ${nombreRecurso(p.recurso)}`).includes(buscado) &&
      (!modulo || p.recurso === modulo)
  );
  const rolesVisibles = roles.filter((r) =>
    sinTildes(`${nombreRol(r.nombre)} ${r.descripcion}`).includes(buscado)
  );
  const activos = permisos.filter((p) => p.estaActivo).length;
  const propios = roles.filter((r) => !esDelSistema(r)).length;

  const consulta = vista === 'permisos' ? consultaPermisos : consultaRoles;
  const cargando = consultaRoles.isLoading || consultaPermisos.isLoading;

  async function eliminar() {
    const listo = await ejecutar(() => eliminarRolApi(aEliminar.rolId), 'Rol eliminado');
    if (listo) setAEliminar(null);
  }

  const alternarPermiso = (permiso) =>
    ejecutar(
      () => actualizarPermisoApi(permiso.permisoId, { estaActivo: !permiso.estaActivo }),
      permiso.estaActivo ? 'Permiso desactivado' : 'Permiso activado',
      nombrePermiso(permiso)
    );

  const columnasRoles = [
    { key: 'nombre', label: 'Rol', icon: ShieldCheck, render: (r) => <strong>{nombreRol(r.nombre)}</strong> },
    {
      key: 'descripcion',
      label: 'Descripción',
      icon: FileText,
      render: (r) => <span className="mx-auto block max-w-sm">{r.descripcion || '—'}</span>,
    },
    {
      key: 'tipo',
      label: 'Tipo',
      icon: Layers,
      render: (r) => (
        <Badge color={esDelSistema(r) ? 'teal' : 'amber'}>{esDelSistema(r) ? 'Del sistema' : 'Propio'}</Badge>
      ),
    },
    { key: 'usuarios', label: 'Cuentas', icon: Users, render: (r) => <strong>{r.usuariosCount}</strong> },
    { key: 'permisos', label: 'Permisos', icon: KeyRound, render: (r) => <strong>{r.permisos.length}</strong> },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (r) => (
        <RowActions>
          <RowActionButton
            icon={Grid3x3}
            title="Ver en la matriz"
            tone="view"
            onClick={() => setVista('matriz')}
          />
          <RowActionButton
            icon={Trash2}
            title={esDelSistema(r) ? 'Los roles del sistema no se eliminan' : 'Eliminar rol'}
            tone="danger"
            disabled={esDelSistema(r)}
            onClick={() => setAEliminar(r)}
          />
        </RowActions>
      ),
    },
  ];

  const columnasPermisos = [
    { key: 'nombre', label: 'Permiso', icon: KeyRound, render: (p) => <strong>{nombrePermiso(p)}</strong> },
    { key: 'recurso', label: 'Módulo', icon: Layers, render: (p) => <Badge color="teal">{nombreRecurso(p.recurso)}</Badge> },
    {
      key: 'roles',
      label: 'Roles que lo tienen',
      icon: ShieldCheck,
      render: (p) =>
        roles
          .filter((r) => r.permisos.some((suyo) => suyo.permisoId === p.permisoId))
          .map((r) => nombreRol(r.nombre))
          .join(', ') || '—',
    },
    {
      key: 'activo',
      label: 'Activo',
      icon: Power,
      render: (p) => (
        <Interruptor
          activo={p.estaActivo}
          etiqueta={
            esPermisoEsencial(p)
              ? 'Este permiso no se desactiva: sin él nadie podría dar accesos'
              : `${p.estaActivo ? 'Desactivar' : 'Activar'}: ${nombrePermiso(p)}`
          }
          disabled={ocupado || (esPermisoEsencial(p) && p.estaActivo)}
          onChange={() => alternarPermiso(p)}
        />
      ),
    },
  ];

  const fichas = [
    puedeRoles && { id: 'matriz', texto: 'Matriz', icon: Grid3x3 },
    puedeRoles && { id: 'roles', texto: 'Roles', icon: ShieldCheck },
    puedePermisos && { id: 'permisos', texto: 'Permisos', icon: KeyRound },
    puedePermisos && { id: 'historial', texto: 'Historial', icon: History },
  ].filter(Boolean);

  return (
    <>
      <PanelHero
        icon={KeyRound}
        sobre="Sistema"
        title="Roles"
        resalte="y permisos"
        subtitle="Decide qué puede hacer cada rol. Los cambios se aplican al momento."
        actions={
          puedeRoles && (
            <Button variant="amber" onClick={() => setCreando(true)}>
              <Plus /> Nuevo rol
            </Button>
          )
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Roles', value: roles.length, icon: ShieldCheck, trendText: `${roles.length - propios} del sistema` },
          { label: 'Permisos activos', value: activos, parte: permisos.length ? activos / permisos.length : 0, trendText: `de ${permisos.length}` },
          { label: 'Módulos', value: agruparPorRecurso(permisos).length, icon: Layers, trendText: 'Con permisos propios' },
        ]}
      />
      <Fichas etiqueta="Vista" fichas={fichas} activa={vista} onChange={setVista} />

      {vista !== 'historial' && (
        <PanelFilterBar
          searchValue={texto}
          onSearchChange={setTexto}
          searchPlaceholder={vista === 'roles' ? 'Buscar rol…' : 'Buscar permiso…'}
          hasActiveFilters={Boolean(texto || modulo)}
          onResetFilters={() => {
            setTexto('');
            setModulo('');
          }}
          selects={
            vista === 'roles'
              ? []
              : [
                  {
                    label: 'Módulo',
                    value: modulo,
                    onChange: setModulo,
                    options: [
                      { value: '', label: 'Todos' },
                      ...agruparPorRecurso(permisos).map(([r]) => ({ value: r, label: nombreRecurso(r) })),
                    ],
                  },
                ]
          }
        />
      )}

      {vista === 'historial' && <HistorialPermisos />}
      {vista !== 'historial' && cargando && <TableSkeleton rows={8} />}
      {vista !== 'historial' && consulta.isError && <ErrorState onRetry={consulta.refetch} />}
      {!cargando && !consulta.isError && vista === 'matriz' && (
        <MatrizPermisos roles={roles} permisos={permisosVisibles} editable={puedePermisos} />
      )}
      {!cargando && !consulta.isError && vista === 'roles' && (
        <DataTable
          title="Roles"
          subtitle="Al eliminar un rol, sus cuentas pierden esos permisos"
          icon={ShieldCheck}
          columns={columnasRoles}
          data={rolesVisibles}
          rowKey="rolId"
          clientPageSize={8}
          itemLabel="roles"
        />
      )}
      {!cargando && !consulta.isError && vista === 'permisos' && (
        <DataTable
          title="Permisos"
          subtitle="Un permiso desactivado deja de funcionar en todos los roles"
          icon={KeyRound}
          columns={columnasPermisos}
          data={permisosVisibles}
          rowKey="permisoId"
          clientPageSize={10}
          itemLabel="permisos"
        />
      )}

      {creando && <RolModal onClose={() => setCreando(false)} />}
      <ConfirmModal
        open={Boolean(aEliminar)}
        onClose={() => setAEliminar(null)}
        onConfirm={eliminar}
        loading={ocupado}
        title="Eliminar rol"
        message={`Se eliminará «${nombreRol(aEliminar?.nombre)}» y ${aEliminar?.usuariosCount ?? 0} cuentas perderán sus permisos. No se puede deshacer.`}
        confirmText="Eliminar rol"
      />
    </>
  );
}
