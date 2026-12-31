import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Eye, FileText, Grid3x3, KeyRound, Layers, Plus, Power, Settings2, ShieldCheck, Trash2, Users } from 'lucide-react';
import { agruparPorRecurso, esPermisoEsencial, nombrePermiso, nombreRecurso, nombreRol, ROLES_SISTEMA, OPERACIONES } from '../../components/admin/etiquetas.js';
import { HistorialPermisos } from '../../components/admin/HistorialPermisos.jsx';
import { Interruptor } from '../../components/admin/Interruptor.jsx';
import { MatrizPermisos } from '../../components/admin/MatrizPermisos.jsx';
import { RolModal } from '../../components/admin/RolModal.jsx';
import { useAccion } from '../../hooks/useAccion.js';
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
import { ConfirmModal } from '../../components/ui/Modal.jsx';
import { TableSkeleton } from '../../components/ui/Skeleton.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import {
  actualizarPermisoApi,
  eliminarRolApi,
  getPermisosApi,
  getRolesApi,
} from '../../features/panel/panelApi.js';
import { parteDe, sinTildes } from '../../utils/format.js';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { opcionValida, useEstadoUrl } from '../../hooks/useEstadoUrl.js';
import { FichaRol } from '../../components/admin/FichaRol.jsx';

const esDelSistema = ({ nombre }) => ROLES_SISTEMA.includes(nombre);
const SIN_ITEMS = [];
const VISTAS = [
  { value: 'matriz', label: 'Matriz' },
  { value: 'roles', label: 'Roles' },
  { value: 'permisos', label: 'Permisos' },
  { value: 'historial', label: 'Historial' },
];
const TIPOS_CAMBIO = [
  { value: '', label: 'Todos los cambios' },
  ...Object.entries(OPERACIONES).map(([value, [label]]) => ({ value, label })),
];

export function AdminRolesPage() {
  const { tienePermiso } = useAuth();
  const puedeRoles = tienePermiso('roles', 'administrar');
  const puedePermisos = tienePermiso('permisos', 'administrar');
  const [inicial] = useState({ vista: puedeRoles ? 'matriz' : 'permisos', texto: '', modulo: '', operacion: '' });
  const [elegido, setElegido] = useEstadoUrl(inicial);
  const { texto, modulo } = elegido;
  const vistas = VISTAS.filter(({ value }) => (['matriz', 'roles'].includes(value) ? puedeRoles : puedePermisos));
  const vista = opcionValida(vistas, elegido.vista);
  const elegir = (campo) => (valor) => setElegido((e) => ({ ...e, [campo]: valor }));
  const [viendo, setViendo] = useState(null);
  const [creando, setCreando] = useState(false);
  const [aEliminar, setAEliminar] = useState(null);
  const [ocupado, ejecutar] = useAccion([['admin-roles'], ['admin-permisos']]);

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
  const cruces = roles.reduce((n, r) => n + r.permisos.length, 0);
  const conCuentas = roles.filter((r) => r.usuariosCount > 0).length;
  const modulos = agruparPorRecurso(permisos);
  const modulosEnUso = modulos.filter(([, lista]) => lista.some((p) => p.estaActivo)).length;
  const propios = roles.filter((r) => !esDelSistema(r)).length;

  const consulta = vista === 'permisos' ? consultaPermisos : consultaRoles;
  const cargando = consultaRoles.isLoading || consultaPermisos.isLoading;

  async function eliminar() {
    const listo = await ejecutar(() => eliminarRolApi(aEliminar.rolId), { exito: ['Rol eliminado'] });
    if (listo) setAEliminar(null);
  }

  const alternarPermiso = (permiso) =>
    ejecutar(() => actualizarPermisoApi(permiso.permisoId, { estaActivo: !permiso.estaActivo }), { exito: [permiso.estaActivo ? 'Permiso desactivado' : 'Permiso activado', nombrePermiso(permiso)] });

  const rolesCon = (p) =>
    roles
      .filter((r) => r.permisos.some((suyo) => suyo.permisoId === p.permisoId))
      .map((r) => nombreRol(r.nombre))
      .join(', ');

  const columnasRoles = [
    { key: 'nombre', label: 'Rol', icon: ShieldCheck, csv: (r) => nombreRol(r.nombre), render: (r) => <Identidad icono={ShieldCheck} titulo={nombreRol(r.nombre)} ancho="sm" /> },
    {
      key: 'descripcion',
      label: 'Descripción',
      icon: FileText,
      csv: (r) => r.descripcion,
      render: (r) => <span className="mx-auto block max-w-sm">{r.descripcion || 'Sin descripción'}</span>,
    },
    {
      key: 'tipo',
      label: 'Tipo',
      icon: Layers,
      csv: (r) => (esDelSistema(r) ? 'Del sistema' : 'Propio'),
      render: (r) => (
        <Badge color={esDelSistema(r) ? 'teal' : 'amber'}>{esDelSistema(r) ? 'Del sistema' : 'Propio'}</Badge>
      ),
    },
    { key: 'usuarios', label: 'Cuentas', icon: Users, csv: (r) => r.usuariosCount, render: (r) => <strong>{r.usuariosCount}</strong> },
    { key: 'permisos', label: 'Permisos', icon: KeyRound, csv: (r) => r.permisos.length, render: (r) => <strong>{r.permisos.length}</strong> },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (r) => (
        <RowActions>
          <RowActionButton
            icon={Eye}
            title={`Ver ${nombreRol(r.nombre)}`}
            tone="view"
            onClick={() => setViendo(r)}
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
    { key: 'nombre', label: 'Permiso', icon: KeyRound, csv: nombrePermiso, render: (p) => <Identidad icono={KeyRound} titulo={nombrePermiso(p)} /> },
    { key: 'recurso', label: 'Módulo', icon: Layers, csv: (p) => nombreRecurso(p.recurso), render: (p) => <Badge color="teal">{nombreRecurso(p.recurso)}</Badge> },
    {
      key: 'roles',
      label: 'Roles que lo tienen',
      icon: ShieldCheck,
      csv: rolesCon,
      render: (p) => rolesCon(p) || 'Ninguno',
    },
    {
      key: 'activo',
      label: 'Activo',
      icon: Power,
      csv: (p) => (p.estaActivo ? 'Sí' : 'No'),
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

  const porModulo = {
    label: 'Módulo',
    campo: 'modulo',
    options: [{ value: '', label: 'Todos' }, ...modulos.map(([r]) => ({ value: r, label: nombreRecurso(r) }))],
  };
  const campos = {
    matriz: porModulo,
    permisos: porModulo,
    historial: { label: 'Tipo de cambio', campo: 'operacion', options: TIPOS_CAMBIO },
  };
  const csv = {
    roles: { nombre: 'roles', columnas: columnasRoles, filas: rolesVisibles },
    historial: undefined,
  };
  const exportable = vista in csv ? csv[vista] : { nombre: 'permisos', columnas: columnasPermisos, filas: permisosVisibles };

  return (
    <>
      <PanelHero
        icon={KeyRound}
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
          { label: 'Roles', value: roles.length, icon: ShieldCheck, trendText: `${propios} ${propios === 1 ? 'propio' : 'propios'}`, texto: `${conCuentas} con cuentas asignadas`, parte: parteDe(conCuentas, roles.length) },
          { label: 'Permisos activos', value: activos, icon: KeyRound, trendText: `de ${permisos.length} permisos`, texto: 'Funcionan en todos los roles', parte: parteDe(activos, permisos.length) },
          { label: 'Módulos en uso', value: modulosEnUso, icon: Layers, trendText: `de ${modulos.length} módulos`, texto: 'Con algún permiso activo', parte: parteDe(modulosEnUso, modulos.length) },
          { label: 'Accesos dados', value: cruces, icon: Grid3x3, trendText: `de ${roles.length * permisos.length} posibles`, texto: 'Cruces marcados en la matriz', parte: parteDe(cruces, roles.length * permisos.length) },
        ]}
      />
      <PanelFilterBar
        searchValue={vista === 'historial' ? undefined : texto}
        onSearchChange={vista === 'historial' ? undefined : elegir('texto')}
        searchPlaceholder={vista === 'roles' ? 'Buscar rol…' : 'Buscar permiso…'}
        hasActiveFilters={Boolean(texto || modulo || elegido.operacion)}
        onResetFilters={() => setElegido((e) => ({ ...e, texto: '', modulo: '', operacion: '' }))}
        conteos={{ matriz: permisosVisibles.length, roles: rolesVisibles.length, permisos: permisosVisibles.length }}
        csv={exportable}
        selects={[
          { label: 'Vista', pestana: true, value: vista, onChange: elegir('vista'), options: vistas },
          ...(campos[vista] ? [{ ...campos[vista], value: elegido[campos[vista].campo], onChange: elegir(campos[vista].campo) }] : []),
        ]}
      />

      {vista === 'historial' && <HistorialPermisos key={elegido.operacion} operacion={elegido.operacion} />}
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

      {viendo && (
        <FichaRol
          rol={viendo}
          delSistema={esDelSistema(viendo)}
          onClose={() => setViendo(null)}
          onMatriz={() => {
            setViendo(null);
            elegir('vista')('matriz');
          }}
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
        datos={[
          [ShieldCheck, 'Rol', nombreRol(aEliminar?.nombre)],
          [Users, 'Cuentas', aEliminar?.usuariosCount ?? 0],
          [KeyRound, 'Permisos', aEliminar?.permisos.length ?? 0],
        ]}
      />
    </>
  );
}
