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
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { ConfirmModal } from '../../components/ui/Modal.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { cambiarActivoUsuarioApi, getUsuariosAdminApi } from '../../features/panel/panelApi.js';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { useEstadoUrl } from '../../hooks/useEstadoUrl.js';
import { todasLasPaginas } from '../../features/rifas/todasLasPaginas.js';
import { parteDe } from '../../utils/format.js';

const POR_PAGINA = 10;
const limpiar = (filtros) =>
  Object.fromEntries(
    Object.entries(filtros)
      .map(([k, v]) => [k, v.trim()])
      .filter(([, v]) => v)
  );
const INICIAL = { search: '', rol: '', activo: '' };
const COLOR_ROL = { ADMINISTRADOR: 'amber', ORGANIZADOR: 'emerald' };

/** Totales de toda la base, no solo de la página visible. */
async function contarCuentas() {
  const contar = (filtro) =>
    getUsuariosAdminApi({ page: 1, limit: 1, ...filtro }).then((r) => r.pagination.total);
  const [total, activas, organizan, administran, participan] = await Promise.all([
    contar(),
    contar({ activo: true }),
    contar({ rol: 'ORGANIZADOR' }),
    contar({ rol: 'ADMINISTRADOR' }),
    contar({ rol: 'PARTICIPANTE' }),
  ]);
  return { total, activas, organizan, administran, participan };
}

export function AdminUsuariosPage() {
  const { tienePermiso, usuario: yo } = useAuth();
  const [filtros, setFiltros] = useEstadoUrl(INICIAL);
  const [page, setPage] = useState(1);
  const [porPagina, setPorPagina] = useState(POR_PAGINA);
  const [creando, setCreando] = useState(false);
  const [accesos, setAccesos] = useState(null);
  const [aRestablecer, setARestablecer] = useState(null);
  const [aCambiar, setACambiar] = useState(null);
  const [ocupado, ejecutar] = useAccion([['admin-usuarios']]);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-usuarios', { ...filtros, page, porPagina }],
    queryFn: () =>
      getUsuariosAdminApi({
        page,
        limit: porPagina,
        ...limpiar(filtros),
      }),
    placeholderData: keepPreviousData,
  });
  const { data: cifras } = useQuery({
    queryKey: ['admin-usuarios', 'cifras'],
    queryFn: contarCuentas,
  });

  const { total = 0, activas = 0, organizan = 0, administran = 0, participan = 0 } = cifras ?? {};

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
      csv: (u) => `${u.nombres} ${u.apellidos}`,
      render: (u) => <Identidad persona={`${u.nombres} ${u.apellidos}`} apoyo={`@${u.alias}`} />,
    },
    {
      key: 'contacto',
      label: 'Contacto',
      ancha: true,
      icon: Mail,
      csv: (u) => `${u.email} ${u.telefono ?? ''}`.trim(),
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
      csv: (u) => u.roles.map(nombreRol).join(', ') || 'Sin rol',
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
      csv: (u) => (u.activo ? 'Activa' : 'Desactivada'),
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
        title="Usuarios"
        resalte="y accesos"
        subtitle="Crea cuentas, asigna roles y activa o desactiva el ingreso."
        actions={
          <>
            {tienePermiso('roles', 'administrar') && (
              <Button to="/admin/roles" variant="secondary">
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
          { label: 'Cuentas', value: total, icon: Users, trendText: 'Registradas', texto: `${participan} participan en rifas`, parte: parteDe(participan, total) },
          { label: 'Activas', value: activas, icon: UserCheck, trendText: `de ${total} cuentas`, texto: `${total - activas} desactivadas`, parte: parteDe(activas, total) },
          { label: 'Organizan rifas', value: organizan, icon: Megaphone, trendText: `de ${total} cuentas`, texto: 'Rol de organización', parte: parteDe(organizan, total) },
          { label: 'Administran', value: administran, icon: ShieldCheck, trendText: `de ${total} cuentas`, texto: 'Rol de administración', parte: parteDe(administran, total) },
        ]}
      />
      <PanelFilterBar
        conteos={{ '': total, ADMINISTRADOR: administran, ORGANIZADOR: organizan, PARTICIPANTE: participan }}
        csv={{ nombre: 'usuarios', columnas, filas: () => todasLasPaginas((p) => getUsuariosAdminApi({ ...p, ...limpiar(filtros) })) }}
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
            pestana: true,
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
          pageSize={porPagina}
          onPageSizeChange={(cantidad) => {
            setPorPagina(cantidad);
            setPage(1);
          }}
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
        datos={[
          [Users, 'Persona', `${aCambiar?.nombres} ${aCambiar?.apellidos}`],
          [Mail, 'Correo', aCambiar?.email],
          [ShieldCheck, 'Roles', aCambiar?.roles.map(nombreRol).join(', ') || 'Sin rol'],
        ]}
        confirmText={aCambiar?.activo ? 'Desactivar' : 'Activar'}
      />
    </>
  );
}
