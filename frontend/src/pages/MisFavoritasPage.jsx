import { useState } from 'react';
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
import { aCentavos, formatearBs, sinTildes, sumarMontosBs, tiempoRestante } from '../utils/format.js';

const POR_PAGINA = 9;
const PRONTO_MS = 72 * 3_600_000;
const VACIOS = { texto: '', situacion: '', orden: 'recientes' };

const faltan = (r) => new Date(r.fechaFin) - Date.now();
const abierta = (r) => r.estado !== 'FINALIZADA' && faltan(r) > 0;
const pronto = (r) => abierta(r) && faltan(r) <= PRONTO_MS;

const SITUACIONES = {
  abiertas: ['Abiertas', abierta],
  pronto: ['Cierran pronto', pronto],
  cerradas: ['Cerradas', (r) => !abierta(r)],
};
const ORDENES = {
  recientes: ['Guardadas hace poco', null],
  cierre: ['Cierre más cercano', (a, b) => new Date(a.fechaFin) - new Date(b.fechaFin)],
  precio: ['Menor precio', (a, b) => aCentavos(a.precioTicket) - aCentavos(b.precioTicket)],
};
const opciones = (mapa) => Object.entries(mapa).map(([value, [label]]) => ({ value, label }));

export function MisFavoritasPage() {
  const { consulta, items } = useFavoritas();
  const comparador = useComparador();
  const [filtros, setFiltros] = useState(VACIOS);
  const [pagina, setPagina] = useState(1);
  const filtrar = (cambio) => {
    setFiltros({ ...filtros, ...cambio });
    setPagina(1);
  };

  if (consulta.isPending) return <CardGridSkeleton count={3} />;
  if (consulta.isError) return <ErrorState onRetry={consulta.refetch} />;

  const abiertas = items.filter(abierta);
  const urgentes = items.filter(pronto).sort(ORDENES.cierre[1]);
  const enJuego = sumarMontosBs(abiertas.flatMap((r) => (r.premios ?? []).map((p) => p.valor)));

  const texto = sinTildes(filtros.texto);
  const enSituacion = SITUACIONES[filtros.situacion]?.[1] ?? (() => true);
  const visibles = items.filter(
    (r) =>
      enSituacion(r) &&
      sinTildes([r.nombre, r.causa?.nombre, ...(r.premios ?? []).map((p) => p.nombre)].join(' ')).includes(texto)
  );
  const comparar = ORDENES[filtros.orden][1];
  if (comparar) visibles.sort(comparar);
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const actual = Math.min(pagina, paginas);
  const inicio = (actual - 1) * POR_PAGINA;
  const enPagina = visibles.slice(inicio, inicio + POR_PAGINA);

  return (
    <>
      <PanelHero
        icon={Heart}
        sobre="Participar"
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
          { label: 'Guardadas', value: items.length, icon: Heart, trendText: 'En tu lista' },
          { label: 'Cierran pronto', value: urgentes.length, icon: AlarmClock, trendText: 'En menos de 3 días' },
          { label: 'Abiertas', value: abiertas.length, icon: CalendarCheck, trendText: 'Puedes participar' },
          { label: 'En premios', value: formatearBs(enJuego), icon: Gift, trendText: 'De tus rifas abiertas' },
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
        searchValue={filtros.texto}
        onSearchChange={(valor) => filtrar({ texto: valor })}
        searchPlaceholder="Rifa, premio o causa"
        hasActiveFilters={filtros !== VACIOS}
        onResetFilters={() => {
          setFiltros(VACIOS);
          setPagina(1);
        }}
        selects={[
          {
            label: 'Situación',
            value: filtros.situacion,
            onChange: (situacion) => filtrar({ situacion }),
            options: [{ value: '', label: 'Todas' }, ...opciones(SITUACIONES)],
          },
          {
            label: 'Ordenar por',
            value: filtros.orden,
            onChange: (orden) => filtrar({ orden }),
            options: opciones(ORDENES),
          },
        ]}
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
          {actual === paginas && enPagina.length % 3 !== 0 && (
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
      {paginas > 1 && (
        <PaginationCard
          page={actual}
          totalPages={paginas}
          total={visibles.length}
          showingFrom={inicio + 1}
          showingTo={inicio + enPagina.length}
          onPageChange={setPagina}
          itemLabel="rifas"
          className="rounded-2xl border"
        />
      )}
      <Comparador
        rifas={comparador.elegidas}
        onQuitar={comparador.alternar}
        onVaciar={comparador.vaciar}
      />
    </>
  );
}
