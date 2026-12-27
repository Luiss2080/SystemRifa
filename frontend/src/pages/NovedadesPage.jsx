import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ArrowDown, Camera, HeartHandshake, History, Newspaper, Ticket } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Galeria } from '../components/novedades/Galeria.jsx';
import { LineaTiempo } from '../components/novedades/LineaTiempo.jsx';
import { NovedadModal } from '../components/novedades/NovedadModal.jsx';
import { TarjetaNovedad } from '../components/novedades/TarjetaNovedad.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Fichas } from '../components/ui/Fichas.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { Select } from '../components/ui/Select.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { FOTOS } from '../datos/fotos.js';
import { TIPOS_NOVEDAD } from '../datos/novedades.js';
import { getNovedades } from '../features/novedades/novedadesApi.js';
import { getCausasPublicas } from '../features/rifas/publicApi.js';

const FICHAS = [
  { id: 'TODAS', texto: 'Todas', icon: Newspaper },
  ...TIPOS_NOVEDAD.map(({ id, plural, icono }) => ({ id, texto: plural, icon: icono })),
];
/** Una destacada y seis pares para la línea de tiempo. */
const POR_PAGINA = 13;

export function NovedadesPage() {
  const [params, setParams] = useSearchParams();
  const tipo = FICHAS.some(({ id }) => id === params.get('tipo')) ? params.get('tipo') : 'TODAS';
  const causa = params.get('causa') ?? '';
  const ver = params.get('ver');

  function cambiar(clave, valor) {
    const nuevos = new URLSearchParams(params);
    if (valor) nuevos.set(clave, valor);
    else nuevos.delete(clave);
    setParams(nuevos, { replace: true, preventScrollReset: true });
  }

  const causas = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });
  const filtros = { ...(tipo === 'TODAS' ? {} : { tipo }), ...(causa ? { causa } : {}) };
  const consulta = useInfiniteQuery({
    queryKey: ['novedades', 'lista', filtros],
    queryFn: ({ pageParam }) => getNovedades({ ...filtros, page: pageParam, limit: POR_PAGINA }),
    initialPageParam: 1,
    getNextPageParam: ({ pagination: { page, totalPages } }) => (page < totalPages ? page + 1 : undefined),
    placeholderData: keepPreviousData,
  });
  const novedades = consulta.data?.pages.flatMap(({ items }) => items) ?? [];
  const [destacada, ...resto] = novedades;

  return (
    <>
      <Portada
        titulo="Mira lo que pasa"
        resalte="después del sorteo"
        miga="Novedades"
        icon={Newspaper}
        foto={FOTOS.voluntarios}
        texto="Avances, entregas y anuncios de cada causa, contados por quienes las llevan adelante."
      />

      <section className="tono-ambar seccion">
        <Titulo etiqueta="Lo más reciente" icon={Newspaper} titulo="Novedades y" resalte="evidencias" />
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Fichas
              etiqueta="Tipo de novedad"
              fichas={FICHAS}
              activa={tipo}
              onChange={(id) => cambiar('tipo', id === 'TODAS' ? '' : id)}
              className="mx-0!"
            />
            <Select
              aria-label="Causa"
              placeholder="Todas las causas"
              className="w-full sm:w-64"
              value={causa}
              onValueChange={(valor) => cambiar('causa', valor && String(valor))}
              options={(causas.data?.items ?? []).map((c) => ({ value: c.causaId, label: c.nombre }))}
            />
          </div>
          {consulta.isPending && <CardGridSkeleton count={3} />}
          {consulta.isError && <ErrorState onRetry={consulta.refetch} />}
          {consulta.isSuccess && !destacada && (
            <EmptyState
              icon={Newspaper}
              title="Todavía no hay novedades aquí"
              description="Prueba con otro tipo u otra causa, o vuelve más adelante."
              action={
                <Button onClick={() => setParams({}, { replace: true, preventScrollReset: true })}>
                  Ver todas
                </Button>
              }
            />
          )}
          {destacada && (
            <div key={destacada.novedadId} className="animate-aparecer">
              <TarjetaNovedad novedad={destacada} forma="destacada" />
            </div>
          )}
        </div>
      </section>

      {resto.length > 0 && (
        <section className="tono-verde seccion">
          <Titulo etiqueta="Línea de tiempo" icon={History} titulo="Paso a paso," resalte="causa por causa" />
          <div className="mt-7">
            <LineaTiempo novedades={resto} />
          </div>
          {consulta.hasNextPage && (
            <div className="mt-6 text-center">
              <Button loading={consulta.isFetchingNextPage} onClick={() => consulta.fetchNextPage()}>
                Ver más novedades <ArrowDown />
              </Button>
            </div>
          )}
        </section>
      )}

      {novedades.some((n) => n.tieneImagen) && (
        <section className="tono-petroleo seccion">
          <Titulo etiqueta="Galería" icon={Camera} titulo="Todo" resalte="en imágenes" />
          <div className="mt-6">
            <Galeria novedades={novedades} />
          </div>
        </section>
      )}

      <Llamado
        titulo="La próxima novedad"
        resalte="puede ser gracias a ti"
        texto="Elige un número o conoce a fondo cada causa."
        acciones={[
          { texto: 'Ver las rifas', to: '/explorar', icon: Ticket },
          { texto: 'Conocer las causas', to: '/causas', icon: HeartHandshake },
        ]}
      />
      {ver && <NovedadModal key={ver} id={ver} onClose={() => cambiar('ver', '')} />}
    </>
  );
}
