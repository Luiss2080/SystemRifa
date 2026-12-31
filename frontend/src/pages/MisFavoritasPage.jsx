import { Link } from 'react-router-dom';
import { AlarmClock, CalendarCheck, Gift, Heart, SearchX, Store } from 'lucide-react';
import { Comparador } from '../components/comunidad/Comparador.jsx';
import { useComparador } from '../components/comunidad/useComparador.js';
import { PanelFilterBar, PanelHero, PanelKpiGrid } from '../components/panel/PanelKit.jsx';
import { TarjetaRifa } from '../components/rifas/TarjetaRifa.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { PaginationCard } from '../components/ui/Paginacion.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { useFavoritas } from '../hooks/useFavoritas.js';
import { aCentavos, formatearBs, formatearFechaCorta, formatearMonto, parteDe, sumarMontosBs, tiempoRestante } from '../utils/format.js';
import { useFiltros } from '../hooks/useFiltros.js';
import { usePaginas } from '../hooks/usePaginas.js';

const POR_PAGINA = 9;
const PRONTO_MS = 72 * 3_600_000;

const faltan = (r) => new Date(r.fechaFin) - Date.now();
const abierta = (r) => r.estado !== 'FINALIZADA' && faltan(r) > 0;
const pronto = (r) => abierta(r) && faltan(r) <= PRONTO_MS;

const FILTROS = [
  {
    label: 'Situación',
    options: [
      { value: '', label: 'Todas' },
      { value: 'abiertas', label: 'Abiertas' },
      { value: 'pronto', label: 'Cierran pronto' },
      { value: 'cerradas', label: 'Cerradas' },
    ],
    cumple: (r, v) => ({ abiertas: abierta(r), pronto: pronto(r), cerradas: !abierta(r) })[v],
  },
];
const porCierre = (a, b) => new Date(a.fechaFin) - new Date(b.fechaFin);
const ORDENES = [
  { value: 'recientes', label: 'Guardadas hace poco' },
  { value: 'cierre', label: 'Cierre más cercano', comparar: porCierre },
  {
    value: 'precio',
    label: 'Menor precio',
    comparar: (a, b) => aCentavos(a.precioTicket) - aCentavos(b.precioTicket),
  },
];
const campos = (r) => [r.nombre, r.causa?.nombre, ...(r.premios ?? []).map((p) => p.nombre)];
const CSV = [
  { label: 'Rifa', csv: (r) => r.nombre },
  { label: 'Causa', csv: (r) => r.causa?.nombre },
  { label: 'Precio (Bs)', csv: (r) => formatearMonto(r.precioTicket) },
  { label: 'Cierre', csv: (r) => formatearFechaCorta(r.fechaFin) },
  { label: 'Situación', csv: (r) => (abierta(r) ? 'Abierta' : 'Cerrada') },
];

export function MisFavoritasPage() {
  const { consulta, items } = useFavoritas();
  const comparador = useComparador();
  const { visibles, barra } = useFiltros(items, { campos, filtros: FILTROS, ordenes: ORDENES });
  const { enPagina, esUltima, paginacion } = usePaginas(visibles, POR_PAGINA);

  if (consulta.isPending) return <CardGridSkeleton count={3} />;
  if (consulta.isError) return <ErrorState onRetry={consulta.refetch} />;

  const abiertas = items.filter(abierta);
  const urgentes = items.filter(pronto).sort(porCierre);

  const sumaPremios = (lista) => Number(sumarMontosBs(lista.flatMap((r) => (r.premios ?? []).map((p) => p.valor))));
  const enJuego = sumaPremios(abiertas);
  const enTotal = sumaPremios(items);

  return (
    <>
      <PanelHero
        icon={Heart}
        title="Tus rifas"
        resalte="favoritas"
        subtitle="Las que guardaste con el corazón, para no perderlas de vista."
        actions={
          <Button to="/explorar" variant="amber" size="sm">
            <Store /> Buscar más rifas
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Guardadas', value: items.length, icon: Heart, trendText: 'En tu lista', texto: 'Con el corazón encendido' },
          { label: 'Cierran pronto', value: urgentes.length, icon: AlarmClock, trendText: `de ${abiertas.length} abiertas`, texto: 'En menos de 3 días', parte: parteDe(urgentes.length, abiertas.length) },
          { label: 'Abiertas', value: abiertas.length, icon: CalendarCheck, trendText: `de ${items.length} guardadas`, texto: 'Puedes participar', parte: parteDe(abiertas.length, items.length) },
          { label: 'En premios', value: formatearBs(enJuego), icon: Gift, trendText: `de ${formatearBs(enTotal)}`, texto: 'De tus rifas abiertas', parte: parteDe(enJuego, enTotal) },
        ]}
      />
      {urgentes.length > 0 && (
        <div
          role="status"
          className="flex animate-aparecer flex-wrap items-center gap-3 rounded-2xl bg-ambar p-3.5 text-tinta shadow-lg shadow-tinta/10"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white">
            <AlarmClock className="size-5 animate-saludar" aria-hidden="true" />
          </span>
          <p className="min-w-52 flex-1 text-sm">
            <strong className="block font-extrabold">
              {urgentes[0].nombre} cierra en {tiempoRestante(urgentes[0].fechaFin)}
            </strong>
            {urgentes.length > 1
              ? `Y otra${urgentes.length > 2 ? `s ${urgentes.length - 1}` : ''} de tu lista también cierra${urgentes.length > 2 ? 'n' : ''} pronto.`
              : `Quedan ${urgentes[0].ticketsDisponibles ?? 0} números libres.`}
          </p>
          <Button to={`/rifas/${urgentes[0].rifaId}`} variant="claro" size="sm">
            Elegir números
          </Button>
        </div>
      )}
      <PanelFilterBar
        {...barra}
        csv={{ nombre: 'mis-favoritas', columnas: CSV, filas: visibles }}
        searchPlaceholder="Rifa, premio o causa"
      />
      {enPagina.length === 0 ? (
        <EmptyState
          icon={items.length ? SearchX : Heart}
          title={items.length ? 'Ninguna favorita coincide' : 'Todavía no guardaste rifas'}
          description={
            items.length
              ? 'Cambia los filtros para ver el resto de tu lista.'
              : 'Toca el corazón de una rifa y la encontrarás aquí.'
          }
          action={!items.length && <Button to="/explorar">Ver rifas abiertas</Button>}
        />
      ) : (
        <div className="escalonado grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {enPagina.map((rifa, i) => (
            <TarjetaRifa
              key={rifa.rifaId}
              rifa={rifa}
              turno={i}
              onComparar={comparador.alternar}
              comparada={comparador.estaElegida(rifa.rifaId)}
            />
          ))}
          {esUltima && enPagina.length % 3 !== 0 && (
            <Link
              to="/explorar"
              className="group flex min-h-52 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-(--acento)/50 bg-white/60 p-6 text-center transition hover:border-(--acento) hover:bg-white"
            >
              <Heart
                className="size-11 animate-flotar text-rose-500 transition group-hover:fill-rose-500"
                aria-hidden="true"
              />
              <strong className="font-titulo text-lg font-extrabold">Suma otra favorita</strong>
              <span className="max-w-56 text-sm text-tinta/70">
                Explora el catálogo y toca el corazón de la rifa que te guste.
              </span>
            </Link>
          )}
        </div>
      )}
      {enPagina.length > 0 && (
        <PaginationCard {...paginacion} itemLabel="rifas" className="rounded-2xl border" />
      )}
      <Comparador
        rifas={comparador.elegidas}
        onQuitar={comparador.alternar}
        onVaciar={comparador.vaciar}
      />
    </>
  );
}
