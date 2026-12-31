import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, BellRing, CalendarDays, CheckCheck, MailCheck } from 'lucide-react';
import { TarjetaAviso } from '../components/cuenta/TarjetaAviso.jsx';
import { PanelFilterBar, PanelHero, PanelKpiGrid } from '../components/panel/PanelKit.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { PaginationCard } from '../components/ui/Paginacion.jsx';
import { TableSkeleton } from '../components/ui/Skeleton.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import {
  eliminarNotificacion,
  getMisNotificaciones,
  marcarNotificacionLeida,
  marcarTodasNotificacionesLeidas,
} from '../features/rifas/publicApi.js';
import { todasLasPaginas } from '../features/rifas/todasLasPaginas.js';
import { extraerErrorApi } from '../utils/apiError.js';
import { formatearFecha, formatearFechaCorta, parteDe } from '../utils/format.js';
import { useFiltros } from '../hooks/useFiltros.js';
import { usePaginas } from '../hooks/usePaginas.js';

const POR_PAGINA = 10;
const SIN_AVISOS = [];
const FILTROS = [
  {
    label: 'Lectura',
    options: [
      { value: '', label: 'Todos' },
      { value: 'sin-leer', label: 'Sin leer' },
      { value: 'leidos', label: 'Leídos' },
    ],
    cumple: (a, v) => a.leida === (v === 'leidos'),
  },
];
const ORDENES = [
  { value: 'recientes', label: 'Más recientes' },
  {
    value: 'antiguos',
    label: 'Más antiguos',
    comparar: (a, b) => new Date(a.fechaCreacion) - new Date(b.fechaCreacion),
  },
];
const campos = (a) => [a.titulo, a.mensaje];
const CSV = [
  { label: 'Fecha', csv: (a) => formatearFecha(a.fechaCreacion) },
  { label: 'Aviso', csv: (a) => a.titulo },
  { label: 'Mensaje', csv: (a) => a.mensaje },
  { label: 'Lectura', csv: (a) => (a.leida ? 'Leído' : 'Sin leer') },
];
const UN_DIA = 86_400_000;

function nombreDia(fecha) {
  const dia = formatearFechaCorta(fecha);
  if (dia === formatearFechaCorta(Date.now())) return 'Hoy';
  if (dia === formatearFechaCorta(Date.now() - UN_DIA)) return 'Ayer';
  return dia;
}

export function NotificacionesPage() {
  const cliente = useQueryClient();
  const toast = useToast();
  const { data: avisos = SIN_AVISOS, isPending, isError, refetch } = useQuery({
    queryKey: ['mis-notificaciones'],
    queryFn: () => todasLasPaginas(getMisNotificaciones),
  });

  const accion = useMutation({
    mutationFn: (hacer) => hacer(),
    onSuccess: () => {
      cliente.invalidateQueries({ queryKey: ['mis-notificaciones'] });
      cliente.invalidateQueries({ queryKey: ['notificaciones-badge'] });
    },
    onError: (err) => toast.error('No se pudo completar', extraerErrorApi(err).message),
  });

  const { visibles, barra } = useFiltros(avisos, { campos, filtros: FILTROS, ordenes: ORDENES });
  const { enPagina, paginacion } = usePaginas(visibles, POR_PAGINA);

  if (isPending) return <TableSkeleton rows={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const sinLeer = avisos.filter((a) => !a.leida).length;
  const leidos = avisos.length - sinLeer;
  const semana = avisos.filter((a) => Date.now() - new Date(a.fechaCreacion) < 7 * UN_DIA).length;
  const dias = Object.entries(Object.groupBy(enPagina, (a) => nombreDia(a.fechaCreacion)));

  return (
    <>
      <PanelHero
        icon={Bell}
        title="Avisos"
        resalte="de tu cuenta"
        subtitle="Reservas, pagos y sorteos que te interesan."
        actions={
          <Button
            variant="amber"
            disabled={!sinLeer || accion.isPending}
            onClick={() => accion.mutate(marcarTodasNotificacionesLeidas)}
          >
            <CheckCheck /> Marcar todo como leído
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Avisos recibidos', value: avisos.length, icon: BellRing, trendText: 'En total', texto: 'Desde que creaste tu cuenta' },
          { label: 'Sin leer', value: sinLeer, icon: Bell, trendText: `de ${avisos.length} avisos`, texto: sinLeer ? 'Por revisar' : 'Estás al día', parte: parteDe(sinLeer, avisos.length) },
          { label: 'Leídos', value: leidos, icon: MailCheck, trendText: `de ${avisos.length} avisos`, texto: 'Ya revisados', parte: parteDe(leidos, avisos.length) },
          { label: 'Esta semana', value: semana, icon: CalendarDays, trendText: `de ${avisos.length} avisos`, texto: 'En los últimos 7 días', parte: parteDe(semana, avisos.length) },
        ]}
      />
      <PanelFilterBar
        {...barra}
        csv={{ nombre: 'mis-avisos', columnas: CSV, filas: visibles }}
        searchPlaceholder="Buscar en tus avisos"
      />
      {enPagina.length === 0 && (
        <EmptyState
          icon={Bell}
          title={avisos.length ? 'Ningún aviso coincide' : 'Todavía no tienes avisos'}
          description={
            avisos.length
              ? 'Cambia los filtros para ver el resto.'
              : 'Aquí te contaremos de tus reservas, pagos y sorteos.'
          }
          action={!avisos.length && <Button to="/explorar">Ver rifas abiertas</Button>}
        />
      )}
      {dias.map(([dia, lista]) => (
        <section key={dia}>
          <h2 className="mb-2 flex items-center gap-3 text-xs font-extrabold tracking-wider text-tinta/70 uppercase after:h-px after:flex-1 after:bg-tinta/15">
            {dia}
          </h2>
          <ul className="escalonado space-y-2">
            {lista.map((aviso) => (
              <TarjetaAviso
                key={aviso.notificacionId}
                aviso={aviso}
                onLeer={() => accion.mutate(() => marcarNotificacionLeida(aviso.notificacionId))}
                onEliminar={() => accion.mutate(() => eliminarNotificacion(aviso.notificacionId))}
              />
            ))}
          </ul>
        </section>
      ))}
      {enPagina.length > 0 && (
        <PaginationCard {...paginacion} itemLabel="avisos" className="rounded-2xl border" />
      )}
    </>
  );
}
