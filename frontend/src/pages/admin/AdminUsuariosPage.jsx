import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { KeyRound, LockKeyhole, Mail, Megaphone, Power, Settings2, ShieldCheck, UserCheck, UserPlus, UserX, Users } from 'lucide-react';
import { nombreRol } from '../../components/admin/etiquetas.js';
import { useAccion } from '../../hooks/useAccion.js';
import { RestablecerPasswordModal } from '../../components/admin/RestablecerPasswordModal.jsx';
import { UsuarioAccesosModal } from '../../components/admin/UsuarioAccesosModal.jsx';
import { UsuarioNuevoModal } from '../../components/admin/UsuarioNuevoModal.jsx';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { Avatar } from '../../components/ui/Avatar.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { ConfirmModal } from '../../components/ui/Modal.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { cambiarActivoUsuarioApi, getUsuariosAdminApi } from '../../features/panel/panelApi.js';

const POR_PAGINA = 10;
const INICIAL = { search: '', rol: '', activo: '' };
const COLOR_ROL = { ADMINISTRADOR: 'amber', ORGANIZADOR: 'emerald' };

/** Totales de toda la base, no solo de la página visible. */
async function contarCuentas() {
  const contar = (filtro) =>
    getUsuariosAdminApi({ page: 1, limit: 1, ...filtro }).then((r) => r.pagination.total);
  const [total, activas, organizan, administran] = await Promise.all([
    contar(),
    contar({ activo: true }),
    contar({ rol: 'ORGANIZADOR' }),
    contar({ rol: 'ADMINISTRADOR' }),
  ]);
  return { total, activas, organizan, administran };
}

export function AdminUsuariosPage() {
  const { tienePermiso, usuario: yo } = useAuth();
  const [filtros, setFiltros] = useState(INICIAL);
  const [page, setPage] = useState(1);
  const [creando, setCreando] = useState(false);
  const [accesos, setAccesos] = useState(null);
  const [aRestablecer, setARestablecer] = useState(null);
  const [aCambiar, setACambiar] = useState(null);
  const [ocupado, ejecutar] = useAccion([['admin-usuarios']]);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-usuarios', { ...filtros, page }],
    queryFn: () =>
      getUsuariosAdminApi({
        page,
        limit: POR_PAGINA,
        ...Object.fromEntries(
          Object.entries(filtros)
            .map(([k, v]) => [k, v.trim()])
            .filter(([, v]) => v)
        ),
      }),
    placeholderData: keepPreviousData,
  });
  const { data: cifras } = useQuery({
    queryKey: ['admin-usuarios', 'cifras'],
    queryFn: contarCuentas,
  });

  const filtrar = (campo) => (valor) => {
    setFiltros((f) => ({ ...f, [campo]: valor }));
    setPage(1);
  };

  async function cambiarEstado() {
    const activar = !aCambiar.activo;
    const listo = await ejecutar(() => cambiarActivoUsuarioApi(aCambiar.usuarioId, activar), { exito: [activar ? 'Cuenta activada' : 'Cuenta desactivada', `@${aCambiar.alias}`] });
    if (listo) setACambiar(null);
  }

  const columnas = [
    {
      key: 'usuario',
      label: 'Persona',
      icon: Users,
      render: (u) => (
        <div className="mx-auto flex w-52 items-center gap-3 text-left">
          <Avatar nombre={`${u.nombres} ${u.apellidos}`} />
          <span className="min-w-0">
            <strong className="block truncate">
              {u.nombres} {u.apellidos}
            </strong>
            <span className="text-xs text-tinta/65">@{u.alias}</span>
          </span>
        </div>
      ),
    },
    {
      key: 'contacto',
      label: 'Contacto',
      icon: Mail,
      render: (u) => (
        <>
          <span className="block font-semibold">{u.email}</span>
          <span className="text-xs text-tinta/65">{u.telefono || 'Sin teléfono'}</span>
        </>
      ),
    },
    {
      key: 'roles',
      label: 'Roles',
      icon: ShieldCheck,
      render: (u) => (
        <span className="flex flex-wrap justify-center gap-1.5">
          {u.roles.length === 0 && <span className="text-xs text-tinta/60">Sin rol</span>}
          {u.roles.map((rol) => (
            <Badge key={rol} color={COLOR_ROL[rol] || 'teal'}>
              {nombreRol(rol)}
            </Badge>
          ))}
        </span>
      ),
    },
    {
      key: 'activo',
      label: 'Estado',
      icon: Power,
      render: (u) => (
        <Badge color={u.activo ? 'emerald' : 'slate'}>{u.activo ? 'Activa' : 'Desactivada'}</Badge>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (u) => {
        const esMia = u.usuarioId === yo?.usuarioId;
        const accion = u.activo ? 'Desactivar cuenta' : 'Activar cuenta';
        return (
          <RowActions>
            <RowActionButton
              icon={KeyRound}
              title="Ver roles y permisos"
              tone="view"
              onClick={() => setAccesos(u)}
            />
            {tienePermiso('usuarios', 'administrar') && (
              <RowActionButton
                icon={LockKeyhole}
                title={esMia ? 'Cambia tu contraseña desde tu perfil' : 'Restablecer contraseña'}
                tone="edit"
                disabled={esMia}
                onClick={() => setARestablecer(u)}
              />
            )}
            {tienePermiso('usuarios', 'administrar') && (
              <RowActionButton
                icon={u.activo ? UserX : UserCheck}
                title={esMia ? 'No puedes desactivar tu propia cuenta' : accion}
                tone={u.activo ? 'danger' : 'primary'}
                disabled={esMia}
                onClick={() => setACambiar(u)}
              />
            )}
          </RowActions>
        );
      },
    },
  ];

  return (
    <>
      <PanelHero
        icon={Users}
        sobre="Sistema"
        title="Usuarios"
        resalte="y accesos"
        subtitle="Crea cuentas, asigna roles y activa o desactiva el ingreso."
        actions={
          <>
            {tienePermiso('roles', 'administrar') && (
              <Button to="/admin/roles" variant="vidrio">
                <ShieldCheck /> Roles
              </Button>
            )}
            <Button variant="amber" onClick={() => setCreando(true)}>
              <UserPlus /> Nueva cuenta
            </Button>
          </>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Cuentas', value: cifras?.total ?? 0, icon: Users, trendText: 'Registradas' },
          { label: 'Activas', value: cifras?.activas ?? 0, parte: cifras?.total ? cifras.activas / cifras.total : 0, trendText: `${(cifras?.total ?? 0) - (cifras?.activas ?? 0)} desactivadas` },
          { label: 'Organizan rifas', value: cifras?.organizan ?? 0, icon: Megaphone, trendText: 'Rol de organización' },
          { label: 'Administran', value: cifras?.administran ?? 0, icon: ShieldCheck, trendText: 'Rol de administración' },
        ]}
      />
      <PanelFilterBar
        searchValue={filtros.search}
        onSearchChange={filtrar('search')}
        searchPlaceholder="Buscar por alias o correo…"
        hasActiveFilters={filtros !== INICIAL}
        onResetFilters={() => {
          setFiltros(INICIAL);
          setPage(1);
        }}
        selects={[
          {
            label: 'Rol',
            value: filtros.rol,
            onChange: filtrar('rol'),
            options: [
              { value: '', label: 'Todos' },
              ...['ADMINISTRADOR', 'ORGANIZADOR', 'PARTICIPANTE'].map((rol) => ({
                value: rol,
                label: nombreRol(rol),
              })),
            ],
          },
          {
            label: 'Estado',
            value: filtros.activo,
            onChange: filtrar('activo'),
            options: [
              { value: '', label: 'Todas' },
              { value: 'true', label: 'Activas' },
              { value: 'false', label: 'Desactivadas' },
            ],
          },
        ]}
      />
      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          title="Cuentas registradas"
          subtitle="Los datos de contacto solo se ven aquí"
          icon={Users}
          columns={columnas}
          data={data?.items}
          loading={isPending}
          rowKey="usuarioId"
          page={page}
          totalPages={data?.pagination.totalPages}
          total={data?.pagination.total}
          pageSize={POR_PAGINA}
          itemLabel="cuentas"
          onPageChange={setPage}
          emptyTitle="No hay cuentas"
          emptyDescription="Prueba con otra búsqueda u otros filtros."
        />
      )}

      {creando && <UsuarioNuevoModal onClose={() => setCreando(false)} />}
      {accesos && <UsuarioAccesosModal usuario={accesos} onClose={() => setAccesos(null)} />}
      {aRestablecer && (
        <RestablecerPasswordModal usuario={aRestablecer} onClose={() => setARestablecer(null)} />
      )}
      <ConfirmModal
        open={Boolean(aCambiar)}
        onClose={() => setACambiar(null)}
        onConfirm={cambiarEstado}
        loading={ocupado}
        variant={aCambiar?.activo ? 'danger' : 'primary'}
        title={aCambiar?.activo ? 'Desactivar cuenta' : 'Activar cuenta'}
        message={
          aCambiar?.activo
            ? `@${aCambiar.alias} no podrá ingresar y se cerrarán sus sesiones abiertas.`
            : `@${aCambiar?.alias} podrá ingresar otra vez.`
        }
        confirmText={aCambiar?.activo ? 'Desactivar' : 'Activar'}
      />
    </>
  );
}
