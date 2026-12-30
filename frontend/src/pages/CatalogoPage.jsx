import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock, Megaphone, SearchX, Ticket } from 'lucide-react';
import { Comparador } from '../components/comunidad/Comparador.jsx';
import { useComparador } from '../components/comunidad/useComparador.js';
import { FiltrosCatalogo } from '../components/paginas/FiltrosCatalogo.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { ProximaEnCerrar } from '../components/paginas/ProximaEnCerrar.jsx';
import { TarjetaRifa } from '../components/rifas/TarjetaRifa.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { PaginationCard } from '../components/ui/Paginacion.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { FOTOS } from '../datos/fotos.js';
import { getCatalogoRifas, getCausasPublicas } from '../features/rifas/publicApi.js';
import { aCentavos, sinTildes } from '../utils/format.js';

const POR_PAGINA = 9;
const URGENTE_MS = 48 * 3_600_000;

const valorPremio = ({ premios = [] }) => Math.max(0, ...premios.map((p) => aCentavos(p.valor)));

const COMPARAR = {
  cierre: (a, b) => new Date(a.fechaFin) - new Date(b.fechaFin),
  precio: (a, b) => aCentavos(a.precioTicket) - aCentavos(b.precioTicket),
  libres: (a, b) => b.ticketsDisponibles - a.ticketsDisponibles,
  premio: (a, b) => valorPremio(b) - valorPremio(a),
};

function filtrar(rifas, { busqueda, causa, orden, urgente }) {
  const texto = sinTildes(busqueda);
  const limite = Date.now() + URGENTE_MS;
  return rifas
    .filter(
      (r) =>
        (!causa || String(r.causaId) === causa) &&
        (!urgente || new Date(r.fechaFin) <= limite) &&
        sinTildes(
          [r.nombre, r.descripcion, r.causa?.nombre, ...(r.premios ?? []).map((p) => p.nombre)].join(' ')
        ).includes(texto)
    )
    .sort(COMPARAR[orden]);
}

export function CatalogoPage() {
  const [params, setParams] = useSearchParams();
  const [local, setLocal] = useState({ busqueda: '', orden: 'cierre' });
  const [page, setPage] = useState(1);
  const comparador = useComparador();
  const filtros = {
    ...local,
    causa: params.get('causa') ?? '',
    urgente: params.get('urgente') === '1',
  };

  const catalogo = useQuery({
    queryKey: ['catalogo', 'todas'],
    queryFn: () => getCatalogoRifas({ page: 1, limit: 100 }),
  });
  const { data: causas } = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });

  const rifas = catalogo.data?.items ?? [];
  const visibles = filtrar(rifas, filtros);
  const totalPages = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const actual = Math.min(page, totalPages);
  const desde = (actual - 1) * POR_PAGINA;
  const proxima = [...rifas].sort(COMPARAR.cierre)[0];
  const hayFiltros = Boolean(filtros.busqueda || filtros.causa || filtros.urgente);

  /** La causa y el cierre próximo van en la dirección, para poder compartirla. */
  function cambiar(cambios) {
    const { causa, urgente, ...resto } = { ...filtros, ...cambios };
    setLocal(resto);
    setParams(
      { ...(causa && { causa }), ...(urgente && { urgente: '1' }) },
      { replace: true, preventScrollReset: true }
    );
    setPage(1);
  }

  return (
    <>
      <Portada
        titulo="Elige tu número"
        resalte="y gana ayudando"
        miga="Catálogo de rifas"
        icon={Ticket}
        foto={FOTOS.sorteo}
        texto="Compara premios, precios y números libres. Cada rifa apoya una causa con nombre propio."
      />

      <section className="tono-verde seccion">
        {proxima && !hayFiltros && <ProximaEnCerrar rifa={proxima} />}
        <Titulo
          etiqueta="Catálogo"
          icon={Ticket}
          titulo="Rifas"
          resalte={filtros.urgente ? 'que cierran pronto' : 'abiertas ahora'}
          className={proxima && !hayFiltros ? 'mt-9' : ''}
        />
        <div className="mt-6 space-y-5">
          <FiltrosCatalogo
            filtros={filtros}
            cambiar={cambiar}
            causas={causas?.items ?? []}
            activos={hayFiltros}
            onLimpiar={() => cambiar({ busqueda: '', causa: '', urgente: false, orden: 'cierre' })}
          />
          {catalogo.isPending && <CardGridSkeleton />}
          {catalogo.isError && <ErrorState onRetry={catalogo.refetch} />}
          {catalogo.isSuccess && visibles.length === 0 && (
            <EmptyState
              icon={hayFiltros ? SearchX : CalendarClock}
              title={hayFiltros ? 'Ninguna rifa coincide' : 'Se acerca la próxima rifa'}
              description={
                hayFiltros
                  ? 'Prueba con otra palabra o quita los filtros para ver todo el catálogo.'
                  : 'Ahora no hay rifas abiertas. Mientras tanto, conoce las causas que apoyamos.'
              }
              action={<Button to={hayFiltros ? '/explorar' : '/causas'}>{hayFiltros ? 'Ver todas' : 'Ver las causas'}</Button>}
            />
          )}
          {visibles.length > 0 && (
            <>
              <div
                key={`${actual}-${filtros.causa}-${filtros.urgente}-${filtros.orden}`}
                className="escalonado grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                {visibles.slice(desde, desde + POR_PAGINA).map((rifa, i) => (
                  <TarjetaRifa
                    key={rifa.rifaId}
                    rifa={rifa}
                    turno={i}
                    onComparar={comparador.alternar}
                    comparada={comparador.estaElegida(rifa.rifaId)}
                  />
                ))}
              </div>
              <PaginationCard
                page={actual}
                totalPages={totalPages}
                total={visibles.length}
                showingFrom={desde + 1}
                showingTo={Math.min(desde + POR_PAGINA, visibles.length)}
                onPageChange={setPage}
                itemLabel="rifas"
                className="rounded-2xl border bg-white shadow-sm"
              />
            </>
          )}
        </div>
      </section>

      <Comparador
        rifas={comparador.elegidas}
        onQuitar={comparador.alternar}
        onVaciar={comparador.vaciar}
      />

      <Llamado
        titulo="¿Tienes una causa"
        resalte="que merece ayuda?"
        texto="Propón tu rifa: administración la revisa y la publica en este catálogo."
        acciones={[
          { texto: 'Organizar una rifa', to: '/organizar', icon: Megaphone },
          { texto: 'Cómo funciona', to: '/como-funciona' },
        ]}
      />
    </>
  );
}
