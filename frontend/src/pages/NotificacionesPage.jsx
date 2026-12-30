import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, BellRing, CheckCheck, MailCheck } from 'lucide-react';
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
import { formatearFechaCorta, sinTildes } from '../utils/format.js';

const POR_PAGINA = 10;
const VACIOS = { texto: '', lectura: '', orden: 'recientes' };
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
  const [filtros, setFiltros] = useState(VACIOS);
  const [pagina, setPagina] = useState(1);
  const { data: avisos = [], isPending, isError, refetch } = useQuery({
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

  if (isPending) return <TableSkeleton rows={5} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const filtrar = (campo) => (valor) => {
    setFiltros((f) => ({ ...f, [campo]: valor }));
    setPagina(1);
  };
  const sinLeer = avisos.filter((a) => !a.leida).length;
  const texto = sinTildes(filtros.texto);
  const visibles = avisos.filter(
    (a) =>
      (!filtros.lectura || a.leida === (filtros.lectura === 'leidos')) &&
      sinTildes(`${a.titulo} ${a.mensaje}`).includes(texto)
  );
  if (filtros.orden === 'antiguos') visibles.reverse();

  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const actual = Math.min(pagina, paginas);
  const inicio = (actual - 1) * POR_PAGINA;
  const enPagina = visibles.slice(inicio, inicio + POR_PAGINA);
  const dias = Object.entries(Object.groupBy(enPagina, (a) => nombreDia(a.fechaCreacion)));

  return (
    <>
      <PanelHero
        icon={Bell}
        sobre="Mi cuenta"
        title="Avisos"
        resalte="de tu cuenta"
        subtitle="Reservas, pagos y sorteos que te interesan."
      />
      <PanelKpiGrid
        items={[
          { label: 'Avisos recibidos', value: avisos.length, icon: BellRing, trendText: 'En total' },
          { label: 'Sin leer', value: sinLeer, icon: Bell, trendText: sinLeer ? 'Por revisar' : 'Estás al día' },
          { label: 'Leídos', value: avisos.length - sinLeer, icon: MailCheck, trendText: 'Ya revisados' },
        ]}
      />
      <PanelFilterBar
        searchValue={filtros.texto}
        onSearchChange={filtrar('texto')}
        searchPlaceholder="Buscar en tus avisos"
        hasActiveFilters={filtros !== VACIOS}
        onResetFilters={() => {
          setFiltros(VACIOS);
          setPagina(1);
        }}
        selects={[
          {
            label: 'Lectura',
            value: filtros.lectura,
            onChange: filtrar('lectura'),
            options: [
              { value: '', label: 'Todos' },
              { value: 'sin-leer', label: 'Sin leer' },
              { value: 'leidos', label: 'Leídos' },
            ],
          },
          {
            label: 'Ordenar por',
            value: filtros.orden,
            onChange: filtrar('orden'),
            options: [
              { value: 'recientes', label: 'Más recientes' },
              { value: 'antiguos', label: 'Más antiguos' },
            ],
          },
        ]}
        rightActions={
          <Button
            className="h-11"
            disabled={!sinLeer || accion.isPending}
            onClick={() => accion.mutate(marcarTodasNotificacionesLeidas)}
          >
            <CheckCheck /> Marcar todo como leído
          </Button>
        }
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
      {paginas > 1 && (
        <PaginationCard
          page={actual}
          totalPages={paginas}
          total={visibles.length}
          showingFrom={inicio + 1}
          showingTo={inicio + enPagina.length}
          onPageChange={setPagina}
          itemLabel="avisos"
          className="rounded-2xl border"
        />
      )}
    </>
  );
}
