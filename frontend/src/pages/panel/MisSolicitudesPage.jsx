import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  FilePlus2,
  FolderKanban,
  MessageSquareText,
  Settings2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { DetalleSolicitud } from '../../components/solicitudes/DetalleSolicitud.jsx';
import {
  camposSolicitud,
  cifrasSolicitudes,
  CODIGOS_SOLICITUD,
  columnaRifa,
  columnasSolicitud,
  ESTADOS_SOLICITUD,
  ORDENES_SOLICITUD,
} from '../../components/solicitudes/listado.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { EmptyState, ErrorState } from '../../components/ui/Feedback.jsx';
import { getMisSolicitudesApi } from '../../features/panel/panelApi.js';
import { useListado, useTotales } from '../../hooks/useListado.js';

const CLAVE = 'mis-solicitudes';

/** Qué sigue cuando administración todavía no dejó una nota. */
const SIGUE = {
  REVISION: 'Administración la está revisando.',
  ESPERANDO_PAGO: 'Falta el pago de publicación.',
  PAGO_CONFIRMADO: 'Lista para la aprobación final.',
  APROBADA: 'La rifa ya está creada: gestiona sus premios.',
  RECHAZADA: 'Puedes enviar una nueva propuesta.',
};

export function MisSolicitudesPage() {
  const navigate = useNavigate();
  const [detalle, setDetalle] = useState(null);
  const { consulta, filas, total, filtros, paginacion, exportar } = useListado({
    clave: CLAVE,
    consultar: getMisSolicitudesApi,
    campos: camposSolicitud,
    estados: ESTADOS_SOLICITUD,
    ordenes: ORDENES_SOLICITUD,
  });
  const totales = useTotales(CLAVE, getMisSolicitudesApi, CODIGOS_SOLICITUD);
  const sinNada = consulta.isSuccess && total === 0 && !filtros.hasActiveFilters;

  const columnas = [
    columnaRifa,
    ...columnasSolicitud,
    {
      key: 'sigue',
      label: 'Qué sigue',
      icon: MessageSquareText,
      csv: (s) => s.observacion || SIGUE[s.estado],
      render: (s) => (
        <p className="mx-auto line-clamp-2 max-w-52 min-w-36 text-xs">
          {s.observacion || SIGUE[s.estado]}
        </p>
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (s) => (
        <RowActions>
          <RowActionButton
            icon={Eye}
            title="Ver la solicitud"
            tone="view"
            onClick={() => setDetalle(s)}
          />
          {s.rifa && (
            <RowActionButton
              icon={Settings2}
              title="Gestionar la rifa"
              tone="primary"
              onClick={() => navigate(`/organizador/rifas/${s.rifa.rifaId}`)}
            />
          )}
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={FolderKanban}
        title="Mis"
        resalte="solicitudes"
        subtitle="Sigue cada propuesta desde la revisión hasta que se convierte en rifa."
        actions={
          <Button to="/solicitudes/nueva" variant="amber" size="sm">
            <FilePlus2 /> Nueva solicitud
          </Button>
        }
      />
      <PanelKpiGrid items={cifrasSolicitudes(totales)} />
      {consulta.isError && <ErrorState onRetry={consulta.refetch} />}
      {sinNada && (
        <EmptyState
          icon={FolderKanban}
          title="Todavía no enviaste solicitudes"
          description="Propón tu rifa en tres pasos y sigue aquí la respuesta."
          action={
            <Button to="/solicitudes/nueva">
              <FilePlus2 /> Crear la primera
            </Button>
          }
        />
      )}
      {!consulta.isError && !sinNada && (
        <>
          <PanelFilterBar
            {...filtros}
            conteos={totales}
            csv={exportar('mis-solicitudes', columnas)}
            searchPlaceholder="Buscar por rifa, causa o referencia"
          />
          <DataTable
            title="Propuestas enviadas"
            subtitle="Te avisamos en cada cambio"
            icon={FolderKanban}
            columns={columnas}
            data={filas}
            loading={consulta.isPending}
            rowKey="rifaSolicitadaId"
            itemLabel={total === 1 ? 'solicitud' : 'solicitudes'}
            emptyTitle="No hay solicitudes con estos filtros"
            emptyDescription="Cambia el estado o quita la búsqueda."
            {...paginacion}
          />
        </>
      )}
      {detalle && (
        <DetalleSolicitud
          solicitud={detalle}
          onClose={() => setDetalle(null)}
          footer={
            detalle.rifa ? (
              <Button to={`/organizador/rifas/${detalle.rifa.rifaId}`} size="sm">
                <Settings2 /> Gestionar la rifa
              </Button>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => setDetalle(null)}>
                Cerrar
              </Button>
            )
          }
        />
      )}
    </>
  );
}
