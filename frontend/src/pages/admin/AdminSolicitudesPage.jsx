import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  ClipboardList,
  Eye,
  FilePlus2,
  ListChecks,
  Settings2,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { AprobarSolicitud } from '../../components/solicitudes/AprobarSolicitud.jsx';
import { CambiarEstado } from '../../components/solicitudes/CambiarEstado.jsx';
import { DetalleSolicitud } from '../../components/solicitudes/DetalleSolicitud.jsx';
import {
  camposSolicitud,
  cifrasSolicitudes,
  CODIGOS_SOLICITUD,
  columnaRifa,
  columnasSolicitud,
  esAbierta,
  ESTADOS_SOLICITUD,
  ORDENES_SOLICITUD,
} from '../../components/solicitudes/listado.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { getSolicitudesAdminApi } from '../../features/panel/panelApi.js';
import { useListado, useTotales } from '../../hooks/useListado.js';
import { nombrePersona } from '../../utils/format.js';

const CLAVE = 'admin-solicitudes';

export function AdminSolicitudesPage() {
  const navigate = useNavigate();
  const [ventana, setVentana] = useState({});
  const { consulta, filas, total, filtros, paginacion, exportar } = useListado({
    clave: CLAVE,
    consultar: getSolicitudesAdminApi,
    campos: camposSolicitud,
    estados: ESTADOS_SOLICITUD,
    ordenes: ORDENES_SOLICITUD,
  });
  const totales = useTotales(CLAVE, getSolicitudesAdminApi, CODIGOS_SOLICITUD);
  const { tipo, solicitud } = ventana;
  const abrir = (nueva, s) => setVentana({ tipo: nueva, solicitud: s });
  const cerrar = () => setVentana({});

  const columnas = [
    columnaRifa,
    {
      key: 'solicitante',
      label: 'Solicitante',
      icon: User,
      csv: (s) => nombrePersona(s.usuario),
      render: (s) => <Identidad persona={nombrePersona(s.usuario)} apoyo={`@${s.usuario?.alias}`} ancho="sm" />,
    },
    ...columnasSolicitud,
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (s) => (
        <RowActions>
          <RowActionButton
            icon={Eye}
            title="Ver la propuesta"
            tone="view"
            onClick={() => abrir('detalle', s)}
          />
          {esAbierta(s) && (
            <RowActionButton
              icon={ListChecks}
              title="Avanzar o rechazar"
              tone="edit"
              onClick={() => abrir('estado', s)}
            />
          )}
          {s.estado === 'PAGO_CONFIRMADO' && (
            <RowActionButton
              icon={Check}
              title="Aprobar y crear la rifa"
              tone="primary"
              onClick={() => abrir('aprobar', s)}
            />
          )}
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
        icon={ClipboardList}
        title="Solicitudes de"
        resalte="rifas"
        subtitle="Revisa la propuesta, confirma el pago de publicación y aprueba para crear la rifa."
        actions={
          <Button to="/solicitudes/nueva" variant="amber" size="sm">
            <FilePlus2 /> Nueva solicitud
          </Button>
        }
      />
      <PanelKpiGrid items={cifrasSolicitudes(totales)} />
      <PanelFilterBar
        {...filtros}
        conteos={totales}
        csv={exportar('solicitudes', columnas)}
        searchPlaceholder="Buscar por rifa, persona o referencia"
      />
      {consulta.isError ? (
        <ErrorState onRetry={consulta.refetch} />
      ) : (
        <DataTable
          title="Propuestas recibidas"
          subtitle="Las aprobadas ya tienen su rifa creada"
          icon={ClipboardList}
          columns={columnas}
          data={filas}
          loading={consulta.isPending}
          rowKey="rifaSolicitadaId"
          itemLabel={total === 1 ? 'solicitud' : 'solicitudes'}
          emptyTitle="No hay solicitudes con estos filtros"
          emptyDescription="Cambia el estado o quita la búsqueda."
          {...paginacion}
        />
      )}
      {tipo === 'detalle' && (
        <DetalleSolicitud
          solicitud={solicitud}
          onClose={cerrar}
          footer={
            esAbierta(solicitud) ? (
              <>
                <Button variant="secondary" size="sm" onClick={() => abrir('estado', solicitud)}>
                  <ListChecks /> Avanzar o rechazar
                </Button>
                {solicitud.estado === 'PAGO_CONFIRMADO' && (
                  <Button size="sm" onClick={() => abrir('aprobar', solicitud)}>
                    <Check /> Aprobar
                  </Button>
                )}
              </>
            ) : (
              <Button variant="secondary" size="sm" onClick={cerrar}>
                Cerrar
              </Button>
            )
          }
        />
      )}
      {tipo === 'estado' && <CambiarEstado solicitud={solicitud} onClose={cerrar} />}
      {tipo === 'aprobar' && <AprobarSolicitud solicitud={solicitud} onClose={cerrar} />}
    </>
  );
}
