import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { CheckCheck, CircleDot, Hourglass, Inbox, MessageSquareText, Settings2 } from 'lucide-react';
import { DetalleConsulta } from '../../components/atencion/DetalleConsulta.jsx';
import { ListaConsultas } from '../../components/atencion/ListaConsultas.jsx';
import { PanelCard, PanelFilterBar, PanelHero, PanelKpiGrid } from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState, ErrorState, Spinner } from '../../components/ui/Feedback.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { PaginationCard } from '../../components/ui/Paginacion.jsx';
import { ESTADOS, MOTIVOS } from '../../datos/consultas.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getConsultasApi, getResumenConsultasApi } from '../../features/atencion/atencionApi.js';
import { useMedia } from '../../hooks/useMedia.js';
import { useEstadoUrl } from '../../hooks/useEstadoUrl.js';
import { todasLasPaginas } from '../../features/rifas/todasLasPaginas.js';
import { formatearFecha, parteDe } from '../../utils/format.js';

const POR_PAGINA = 7;
const INICIAL = { estado: '', motivo: '', orden: 'recientes', texto: '' };
const OPCIONES = {
  estado: [
    { value: '', label: 'Todas' },
    ...ESTADOS.map(({ id, texto }) => ({ value: id, label: texto })),
  ],
  motivo: [
    { value: '', label: 'Todos los motivos' },
    ...MOTIVOS.map(({ id, texto }) => ({ value: id, label: texto })),
  ],
  orden: [
    { value: 'recientes', label: 'Más recientes' },
    { value: 'antiguas', label: 'Más antiguas' },
  ],
};

const nombreDe = (lista, id) => lista.find((x) => x.id === id)?.texto ?? id;
const CSV = [
  { label: 'Consulta', csv: (c) => c.consultaId },
  { label: 'Nombre', csv: (c) => c.nombre },
  { label: 'Contacto', csv: (c) => c.contacto },
  { label: 'Motivo', csv: (c) => nombreDe(MOTIVOS, c.motivo) },
  { label: 'Mensaje', csv: (c) => c.mensaje },
  { label: 'Estado', csv: (c) => nombreDe(ESTADOS, c.estado) },
  { label: 'Recibida', csv: (c) => formatearFecha(c.creadoEn) },
];

/** Bandeja de consultas: la lista a un lado y la consulta abierta al otro. */
export function AdminConsultasPage() {
  const { tienePermiso } = useAuth();
  const ancha = useMedia('(min-width: 64rem)');
  const [filtros, setFiltros] = useEstadoUrl(INICIAL);
  const { texto } = filtros;
  const [busqueda, setBusqueda] = useState(texto);
  const [porPagina, setPorPagina] = useState(POR_PAGINA);
  const [page, setPage] = useState(1);
  const [elegida, setElegida] = useState(null);

  // Espera a que la persona termine de escribir antes de consultar.
  useEffect(() => {
    const id = setTimeout(() => {
      setBusqueda(texto.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [texto]);

  const params = {
    page,
    limit: porPagina,
    orden: filtros.orden,
    ...(filtros.estado && { estado: filtros.estado }),
    ...(filtros.motivo && { motivo: filtros.motivo }),
    ...(busqueda && { search: busqueda }),
  };
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-consultas', params],
    queryFn: () => getConsultasApi(params),
    placeholderData: keepPreviousData,
  });
  const { data: resumen } = useQuery({
    queryKey: ['admin-consultas', 'resumen'],
    queryFn: getResumenConsultasApi,
  });

  const consultas = data?.items ?? [];
  const { total = 0, totalPages = 1 } = data?.pagination ?? {};
  const abierta = consultas.find(({ consultaId }) => consultaId === elegida);
  const visible = abierta ?? (ancha ? consultas[0] : undefined);
  const { NUEVA = 0, EN_PROCESO = 0, RESUELTA = 0 } = resumen?.porEstado ?? {};
  const todas = resumen?.total ?? 0;
  const desde = (page - 1) * porPagina;

  const exportarConsultas = () =>
    todasLasPaginas((p) => getConsultasApi({ ...params, ...p }));

  // Al resolver la última consulta de una página, vuelve a la anterior.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const filtro = (label, campo) => ({
    label,
    value: filtros[campo],
    options: OPCIONES[campo],
    onChange: (valor) => {
      setFiltros((f) => ({ ...f, [campo]: valor }));
      setPage(1);
    },
  });

  return (
    <>
      <PanelHero
        icon={MessageSquareText}
        title="Bandeja de"
        resalte="consultas"
        subtitle="Lee lo que escriben desde Contacto, responde por WhatsApp o correo y deja notas."
        actions={
          tienePermiso('ajustes', 'administrar') && (
            <Button to="/admin/ajustes" variant="secondary" size="sm">
              <Settings2 /> Datos de contacto
            </Button>
          )
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Nuevas', value: NUEVA, icon: CircleDot, accent: 'ambar', trendText: NUEVA ? 'Esperan respuesta' : 'Todo al día', texto: 'Nadie las abrió todavía', parte: parteDe(NUEVA, todas) },
          { label: 'En proceso', value: EN_PROCESO, icon: Hourglass, accent: 'petroleo', trendText: 'En conversación', texto: 'Ya las atiende alguien', parte: parteDe(EN_PROCESO, todas) },
          { label: 'Resueltas', value: RESUELTA, icon: CheckCheck, accent: 'verde', trendText: 'Consultas cerradas', texto: 'Parte de lo recibido', parte: parteDe(RESUELTA, todas) },
          { label: 'Recibidas', value: todas, icon: Inbox, accent: 'petroleo', trendText: `Atendidas: ${EN_PROCESO + RESUELTA}`, texto: 'Ya salieron de la bandeja', parte: parteDe(EN_PROCESO + RESUELTA, todas) },
        ]}
      />
      <PanelFilterBar
        searchValue={texto}
        onSearchChange={(valor) => setFiltros((f) => ({ ...f, texto: valor }))}
        conteos={{ '': todas, NUEVA, EN_PROCESO, RESUELTA }}
        csv={{ nombre: 'consultas', columnas: CSV, filas: exportarConsultas }}
        searchPlaceholder="Buscar por nombre, contacto o mensaje"
        hasActiveFilters={Boolean(texto || filtros.estado || filtros.motivo || filtros.orden !== INICIAL.orden)}
        onResetFilters={() => {
          setFiltros(INICIAL);
          setPage(1);
        }}
        selects={[{ ...filtro('Estado', 'estado'), pestana: true }, filtro('Motivo', 'motivo'), filtro('Ordenar por', 'orden')]}
      />

      {isError && <ErrorState onRetry={refetch} />}
      {isPending && <Spinner size="lg" className="mx-auto my-12" />}
      {data && total === 0 && (
        <EmptyState
          icon={Inbox}
          title={todas ? 'Ninguna consulta coincide' : 'La bandeja está vacía'}
          description={
            todas
              ? 'Cambia los filtros o quita la búsqueda.'
              : 'Aquí llegan los mensajes que se envían desde la página de Contacto.'
          }
        />
      )}
      {consultas.length > 0 && (
        <div className="grid items-start gap-3 lg:grid-cols-[1fr_1.25fr]">
          <PanelCard icon={Inbox} title="Consultas" subtitle={`${total} en esta vista`} accent="petroleo">
            <ListaConsultas
              key={page}
              consultas={consultas}
              elegida={visible?.consultaId}
              onElegir={setElegida}
            />
            <PaginationCard
                page={page}
                totalPages={totalPages}
                total={total}
                showingFrom={desde + 1}
                showingTo={desde + consultas.length}
                onPageChange={setPage}
                itemLabel="consultas"
                className="mt-3 rounded-xl"
                pageSize={porPagina}
                onPageSizeChange={(cantidad) => {
                  setPorPagina(cantidad);
                  setPage(1);
                }}
              />
          </PanelCard>
          {ancha && visible && (
            <PanelCard
              key={visible.consultaId}
              icon={MessageSquareText}
              title={`Consulta n.º ${visible.consultaId}`}
              subtitle="Lee, responde y cambia su estado"
              accent="verde"
              className="lg:sticky lg:top-20"
            >
              <DetalleConsulta consulta={visible} />
            </PanelCard>
          )}
        </div>
      )}
      <Modal
        open={!ancha && Boolean(abierta)}
        onClose={() => setElegida(null)}
        icon={MessageSquareText}
        badge="Consulta"
        title={`N.º ${abierta?.consultaId ?? ''}`}
      >
        {abierta && <DetalleConsulta key={abierta.consultaId} consulta={abierta} />}
      </Modal>
    </>
  );
}
