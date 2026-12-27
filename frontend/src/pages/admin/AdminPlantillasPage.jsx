import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, Braces, CircleCheck, CirclePause, Eye, Mail, MessageSquareText, Pencil, Plus, Power, Settings2 } from 'lucide-react';
import { Interruptor } from '../../components/admin/Interruptor.jsx';
import { PlantillaModal } from '../../components/admin/PlantillaModal.jsx';
import { evento, nombreVariable } from '../../components/admin/plantillas.js';
import { useAccion } from '../../components/admin/useAccion.js';
import { VistaPlantilla } from '../../components/admin/VistaPlantilla.jsx';
import { colorPanel } from '../../components/panel/colores.js';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { actualizarTipoNotificacionApi, getTiposNotificacionApi } from '../../features/panel/panelApi.js';
import { sinTildes } from '../../utils/format.js';

export function AdminPlantillasPage() {
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState('todas');
  const [editando, setEditando] = useState(null);
  const [viendo, setViendo] = useState(null);
  const { ejecutar, ocupado } = useAccion('admin-plantillas');
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-plantillas'],
    queryFn: getTiposNotificacionApi,
  });
  const plantillas = useMemo(() => data?.items ?? [], [data]);

  const visibles = plantillas.filter(
    (p) =>
      sinTildes(`${evento(p.codigo).nombre} ${p.plantillaTitulo} ${p.plantillaMensaje}`).includes(
        sinTildes(texto)
      ) &&
      (estado === 'todas' || (estado === 'activas') === p.estaActivo)
  );
  const activas = plantillas.filter((p) => p.estaActivo).length;

  const alternar = (p) =>
    ejecutar(
      () => actualizarTipoNotificacionApi(p.tipoNotificacionId, { estaActivo: !p.estaActivo }),
      p.estaActivo ? 'Aviso en pausa' : 'Aviso activado',
      evento(p.codigo).nombre
    );

  const columnas = [
    {
      key: 'evento',
      label: 'Evento',
      icon: Bell,
      render: (p) => {
        const { nombre, icono: Icono, color } = evento(p.codigo);
        return (
          <span className="mx-auto flex w-48 items-center gap-3 text-left">
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${colorPanel(color).icono}`}
            >
              <Icono className="size-4" aria-hidden="true" />
            </span>
            <strong>{nombre}</strong>
          </span>
        );
      },
    },
    {
      key: 'texto',
      label: 'Título y mensaje',
      icon: MessageSquareText,
      render: (p) => (
        <span className="mx-auto block w-80 text-left">
          <strong className="block truncate">{p.plantillaTitulo}</strong>
          <span className="line-clamp-2 text-xs text-tinta/70">{p.plantillaMensaje}</span>
        </span>
      ),
    },
    {
      key: 'variables',
      label: 'Variables',
      icon: Braces,
      render: (p) => (
        <span className="mx-auto flex max-w-44 flex-wrap justify-center gap-1">
          {(p.variables || []).map((v) => (
            <span
              key={v}
              className="rounded-full bg-ambar/20 px-2 py-0.5 text-[11px] font-bold text-ambar-oscuro"
            >
              {nombreVariable(v)}
            </span>
          ))}
        </span>
      ),
    },
    {
      key: 'activa',
      label: 'Se envía',
      icon: Power,
      render: (p) => (
        <Interruptor
          activo={p.estaActivo}
          disabled={ocupado}
          etiqueta={`${p.estaActivo ? 'Pausar' : 'Activar'}: ${evento(p.codigo).nombre}`}
          onChange={() => alternar(p)}
        />
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (p) => (
        <RowActions>
          <RowActionButton icon={Eye} title="Vista previa" tone="view" onClick={() => setViendo(p)} />
          <RowActionButton icon={Pencil} title="Editar plantilla" tone="edit" onClick={() => setEditando(p)} />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={Mail}
        sobre="Sistema"
        title="Plantillas"
        resalte="de avisos"
        subtitle="Escribe lo que recibe cada cuenta cuando reserva, paga o gana."
        actions={
          <Button variant="amber" onClick={() => setEditando({})}>
            <Plus /> Nueva plantilla
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Plantillas', value: plantillas.length, icon: Mail, trendText: 'Una por evento' },
          { label: 'Se envían', value: activas, icon: CircleCheck, trendText: 'Avisos activos' },
          { label: 'En pausa', value: plantillas.length - activas, icon: CirclePause, trendText: 'No llegan a las cuentas' },
        ]}
      />
      <PanelFilterBar
        searchValue={texto}
        onSearchChange={setTexto}
        searchPlaceholder="Buscar por evento o texto…"
        hasActiveFilters={Boolean(texto || estado !== 'todas')}
        onResetFilters={() => {
          setTexto('');
          setEstado('todas');
        }}
        selects={[
          {
            label: 'Estado',
            value: estado,
            onChange: setEstado,
            options: [
              { value: 'todas', label: 'Todas' },
              { value: 'activas', label: 'Se envían' },
              { value: 'pausa', label: 'En pausa' },
            ],
          },
        ]}
      />
      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          title="Avisos del sistema"
          subtitle="Llegan a las notificaciones de cada cuenta"
          icon={Mail}
          columns={columnas}
          data={visibles}
          loading={isPending}
          rowKey="tipoNotificacionId"
          clientPageSize={8}
          itemLabel="plantillas"
          emptyTitle="No hay plantillas"
          emptyDescription="Prueba con otra búsqueda."
        />
      )}

      {editando && (
        <PlantillaModal
          tipo={editando.tipoNotificacionId ? editando : null}
          onClose={() => setEditando(null)}
        />
      )}
      <Modal
        open={Boolean(viendo)}
        onClose={() => setViendo(null)}
        icon={Eye}
        badge="Vista previa"
        title={viendo ? evento(viendo.codigo).nombre : ''}
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setViendo(null)}>
              Cerrar
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditando(viendo);
                setViendo(null);
              }}
            >
              <Pencil /> Editar
            </Button>
          </>
        }
      >
        {viendo && (
          <VistaPlantilla
            codigo={viendo.codigo}
            titulo={viendo.plantillaTitulo}
            mensaje={viendo.plantillaMensaje}
            variables={viendo.variables || []}
          />
        )}
      </Modal>
    </>
  );
}
