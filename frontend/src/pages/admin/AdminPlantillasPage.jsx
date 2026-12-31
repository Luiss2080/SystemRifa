import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, Braces, CircleCheck, CirclePause, Eye, Mail, MessageSquareText, Pencil, Plus, Power, Settings2 } from 'lucide-react';
import { Interruptor } from '../../components/admin/Interruptor.jsx';
import { PlantillaModal } from '../../components/admin/PlantillaModal.jsx';
import { evento, nombreVariable } from '../../components/admin/plantillas.js';
import { useAccion } from '../../hooks/useAccion.js';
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
import { actualizarTipoNotificacionApi, getTiposNotificacionApi } from '../../features/panel/panelApi.js';
import { parteDe, sinTildes } from '../../utils/format.js';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { useEstadoUrl } from '../../hooks/useEstadoUrl.js';
import { FichaPlantilla } from '../../components/admin/FichaPlantilla.jsx';

const INICIAL = { texto: '', estado: 'todas' };

export function AdminPlantillasPage() {
  const [filtros, setFiltros] = useEstadoUrl(INICIAL);
  const { texto, estado } = filtros;
  const [editando, setEditando] = useState(null);
  const [viendo, setViendo] = useState(null);
  const [ocupado, ejecutar] = useAccion([['admin-plantillas']]);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-plantillas'],
    queryFn: getTiposNotificacionApi,
  });
  const plantillas = useMemo(() => data?.items ?? [], [data]);

  const base = plantillas.filter((p) =>
    sinTildes(`${evento(p.codigo).nombre} ${p.plantillaTitulo} ${p.plantillaMensaje}`).includes(sinTildes(texto))
  );
  const de = (valor) => base.filter((p) => valor === 'todas' || (valor === 'activas') === p.estaActivo);
  const visibles = de(estado);
  const activas = plantillas.filter((p) => p.estaActivo).length;
  const conDatos = plantillas.filter((p) => p.variables?.length).length;

  const alternar = (p) =>
    ejecutar(() => actualizarTipoNotificacionApi(p.tipoNotificacionId, { estaActivo: !p.estaActivo }), { exito: [p.estaActivo ? 'Aviso en pausa' : 'Aviso activado', evento(p.codigo).nombre] });

  const columnas = [
    {
      key: 'evento',
      label: 'Evento',
      icon: Bell,
      csv: (p) => evento(p.codigo).nombre,
      render: (p) => {
        const { nombre, icono, color } = evento(p.codigo);
        return <Identidad icono={icono} titulo={nombre} acento={colorPanel(color).acento} ancho="sm" />;
      },
    },
    {
      key: 'texto',
      label: 'Título y mensaje',
      ancha: true,
      icon: MessageSquareText,
      csv: (p) => `${p.plantillaTitulo}: ${p.plantillaMensaje}`,
      render: (p) => (
        <span className="mx-auto block w-80 text-left max-md:text-center">
          <strong className="block md:truncate">{p.plantillaTitulo}</strong>
          <span className="line-clamp-2 text-xs text-tinta/70">{p.plantillaMensaje}</span>
        </span>
      ),
    },
    {
      key: 'variables',
      label: 'Variables',
      icon: Braces,
      csv: (p) => (p.variables || []).map(nombreVariable).join(', '),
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
      csv: (p) => (p.estaActivo ? 'Sí' : 'En pausa'),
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
          { label: 'Plantillas', value: plantillas.length, icon: Mail, trendText: 'Una por evento', texto: 'Se editan sin tocar el código' },
          { label: 'Se envían', value: activas, icon: CircleCheck, trendText: `de ${plantillas.length} plantillas`, texto: 'Llegan a cada cuenta', parte: parteDe(activas, plantillas.length) },
          { label: 'En pausa', value: plantillas.length - activas, icon: CirclePause, trendText: `de ${plantillas.length} plantillas`, texto: 'No llegan a las cuentas', parte: parteDe(plantillas.length - activas, plantillas.length) },
          { label: 'Con datos propios', value: conDatos, icon: Braces, trendText: `de ${plantillas.length} plantillas`, texto: 'Usan nombre, rifa o monto', parte: parteDe(conDatos, plantillas.length) },
        ]}
      />
      <PanelFilterBar
        searchValue={texto}
        onSearchChange={(valor) => setFiltros((f) => ({ ...f, texto: valor }))}
        searchPlaceholder="Buscar por evento o texto…"
        conteos={{ todas: base.length, activas: de('activas').length, pausa: de('pausa').length }}
        csv={{ nombre: 'plantillas', columnas, filas: visibles }}
        hasActiveFilters={Boolean(texto || estado !== 'todas')}
        onResetFilters={() => setFiltros(INICIAL)}
        selects={[
          {
            label: 'Estado',
            pestana: true,
            value: estado,
            onChange: (valor) => setFiltros((f) => ({ ...f, estado: valor })),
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
      {viendo && (
        <FichaPlantilla
          tipo={viendo}
          onClose={() => setViendo(null)}
          onEditar={() => {
            setEditando(viendo);
            setViendo(null);
          }}
        />
      )}
    </>
  );
}
