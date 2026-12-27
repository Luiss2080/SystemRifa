import { useQuery } from '@tanstack/react-query';
import { ArrowRight, HeartHandshake, Megaphone, Newspaper, SearchX, Ticket } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { MetaCausa } from '../components/causas/MetaCausa.jsx';
import { MuroApoyo } from '../components/causas/MuroApoyo.jsx';
import { TarjetaCausa } from '../components/causas/TarjetaCausa.jsx';
import { UsoDinero } from '../components/causas/UsoDinero.jsx';
import { LineaTiempo } from '../components/novedades/LineaTiempo.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { Compartir } from '../components/rifas/Compartir.jsx';
import { TarjetaRifa } from '../components/rifas/TarjetaRifa.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Carrusel } from '../components/ui/Carrusel.jsx';
import { EmptyState, ErrorState, FullPageSpinner } from '../components/ui/Feedback.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { temaCausa } from '../datos/causas.js';
import { fotoCausa } from '../datos/fotos.js';
import { getNovedades } from '../features/novedades/novedadesApi.js';
import { getCatalogoRifas, getCausasPublicas } from '../features/rifas/publicApi.js';

const VISIBLES = 6;
const TONOS = { 'acento-verde': 'tono-verde', 'acento-ambar': 'tono-ambar', 'acento-petroleo': 'tono-petroleo' };

export function CausaDetallePage() {
  const { id } = useParams();
  const causas = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });
  const causa = causas.data?.items.find((c) => String(c.causaId) === id);
  const rifas = useQuery({
    queryKey: ['catalogo', 'causa', id],
    queryFn: () => getCatalogoRifas({ causaId: id, page: 1, limit: 12 }),
    enabled: Boolean(causa),
  });
  const novedades = useQuery({
    queryKey: ['novedades', 'causa', id],
    queryFn: () => getNovedades({ causa: id, limit: 100 }),
    enabled: Boolean(causa),
  });

  if (causas.isPending) return <FullPageSpinner />;
  if (!causa) {
    return (
      <section className="tono-petroleo seccion flex-1">
        {causas.isError ? (
          <ErrorState onRetry={causas.refetch} />
        ) : (
          <EmptyState
            icon={SearchX}
            title="No encontramos esta causa"
            description="Puede que se haya retirado o que el enlace esté incompleto."
            action={<Button to="/causas">Ver todas las causas</Button>}
          />
        )}
      </section>
    );
  }

  const tema = temaCausa(causa);
  const publicadas = novedades.data?.items ?? [];
  const abiertas = rifas.data?.items ?? [];
  const otras = causas.data.items.filter((c) => c !== causa).slice(0, 6);
  const tarjetas = abiertas.map((rifa, i) => <TarjetaRifa key={rifa.rifaId} rifa={rifa} turno={i} />);

  return (
    <div key={id} className="contents">
      <Portada
        titulo={causa.nombre}
        miga="Causa solidaria"
        icon={tema.icono}
        foto={fotoCausa(tema.id)}
        texto={tema.texto}
      >
        <Compartir titulo={causa.nombre} texto={`Conoce la causa «${causa.nombre}» en Rifas Solidarias.`} />
      </Portada>

      <section className={`seccion ${TONOS[tema.acento] ?? 'tono-petroleo'}`}>
        <MetaCausa causa={causa} totalNovedades={novedades.data?.pagination.total ?? 0} />
        {tarjetas.length > 0 && (
          <div className="mt-8">
            <Titulo etiqueta="Sus rifas" icon={Ticket} titulo="Juega" resalte="por esta causa" />
            <div className="mt-6">
              {tarjetas.length > 3 ? (
                <Carrusel etiqueta="Rifas de la causa">{tarjetas}</Carrusel>
              ) : (
                <div className="flex flex-wrap justify-center gap-4 *:w-full *:max-w-md">{tarjetas}</div>
              )}
            </div>
          </div>
        )}
        {rifas.isSuccess && tarjetas.length === 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-dashed border-tinta/25 bg-white/70 p-4 text-sm font-semibold">
            Esta causa no tiene rifas abiertas ahora.
            <Button size="sm" to="/explorar">
              Ver otras rifas <ArrowRight />
            </Button>
          </div>
        )}
      </section>

      <UsoDinero causa={causa} novedades={publicadas} />

      {publicadas.length > 0 && (
        <section className="tono-verde seccion">
          <Titulo etiqueta="Novedades" icon={Newspaper} titulo="Así va" resalte="esta causa" />
          <div className="mt-7">
            <LineaTiempo novedades={publicadas.slice(0, VISIBLES)} />
          </div>
          {publicadas.length > VISIBLES && (
            <div className="mt-6 text-center">
              <Button to={`/novedades?causa=${id}`}>
                Ver sus {novedades.data.pagination.total} novedades <ArrowRight />
              </Button>
            </div>
          )}
        </section>
      )}

      <MuroApoyo causaId={causa.causaId} />

      {otras.length > 0 && (
        <section className="tono-petroleo seccion">
          <Titulo etiqueta="También puedes ayudar" icon={HeartHandshake} titulo="Otras causas" resalte="te esperan" />
          <div className="revelar mt-6">
            <Carrusel etiqueta="Otras causas">
              {otras.map((c) => (
                <TarjetaCausa key={c.causaId} causa={c} />
              ))}
            </Carrusel>
          </div>
        </section>
      )}

      <Llamado
        titulo="Un número puede"
        resalte="acercarla a su meta"
        texto="Elige una rifa abierta o propón una campaña para esta causa."
        acciones={[
          { texto: 'Ver las rifas', to: abiertas.length ? `/explorar?causa=${id}` : '/explorar', icon: Ticket },
          { texto: 'Organizar una rifa', to: '/organizar', icon: Megaphone },
        ]}
      />
    </div>
  );
}
