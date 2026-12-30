import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarClock, Ticket, Trophy } from 'lucide-react';
import { Agenda } from '../components/inicio/Agenda.jsx';
import { Apoyo } from '../components/inicio/Apoyo.jsx';
import { Bienvenida } from '../components/inicio/Bienvenida.jsx';
import { CausasInicio } from '../components/inicio/Causas.jsx';
import { Cierre } from '../components/inicio/Cierre.jsx';
import { Cinta } from '../components/inicio/Cinta.jsx';
import { Collage } from '../components/inicio/Collage.jsx';
import { Dudas } from '../components/inicio/Dudas.jsx';
import { GranCuenta } from '../components/inicio/GranCuenta.jsx';
import { Impacto } from '../components/inicio/Impacto.jsx';
import { Juegos } from '../components/inicio/Juegos.jsx';
import { Novedades } from '../components/inicio/Novedades.jsx';
import { Pasos } from '../components/inicio/Pasos.jsx';
import { PortadaInicio } from '../components/inicio/Portada.jsx';
import { Simulador } from '../components/inicio/Simulador.jsx';
import { Vitrina3D } from '../components/inicio/Vitrina3D.jsx';
import { TarjetaRifa } from '../components/rifas/TarjetaRifa.jsx';
import { TarjetaSorteo } from '../components/sorteos/TarjetaSorteo.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Carrusel } from '../components/ui/Carrusel.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import {
  getCatalogoRifas,
  getCausasPublicas,
  getResumenPublico,
} from '../features/rifas/publicApi.js';

const EN_AGENDA = 5;
const EN_VITRINA = 9;

export function InicioPage() {
  const resumen = useQuery({ queryKey: ['resumen-publico'], queryFn: getResumenPublico });
  const causas = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });
  const catalogo = useQuery({
    queryKey: ['catalogo', 'inicio'],
    queryFn: () => getCatalogoRifas({ page: 1, limit: 9 }),
  });
  const rifas = catalogo.data?.items ?? [];
  const listaCausas = causas.data?.items ?? [];
  const metricas = resumen.data?.metricas;
  const premios = rifas.flatMap((rifa) => rifa.premios.map((p) => ({ ...p, rifa }))).slice(0, EN_VITRINA);
  const sorteos = resumen.data?.ultimosSorteos ?? [];

  return (
    <>
      <PortadaInicio metricas={metricas} rifas={rifas} />
      <Cinta rifas={rifas} causas={listaCausas} />
      {rifas.length > 0 && <GranCuenta rifa={rifas[0]} />}

      <section className="tono-verde seccion">
        <Titulo
          etiqueta="Rifas abiertas"
          icon={Ticket}
          titulo="Elige tu premio y"
          resalte="juega por alguien"
        />
        <div className="revelar mt-6">
          {catalogo.isPending && <CardGridSkeleton count={3} />}
          {catalogo.isError && <ErrorState onRetry={catalogo.refetch} />}
          {catalogo.isSuccess && rifas.length === 0 && (
            <EmptyState
              icon={CalendarClock}
              title="Se acerca la próxima rifa"
              description="Ahora no hay rifas abiertas. Crea tu cuenta para recibir el aviso cuando se publique una."
              action={<Button to="/registro">Crear mi cuenta</Button>}
            />
          )}
          {rifas.length > 0 && (
            <>
              <Carrusel etiqueta="Rifas abiertas">
                {rifas.map((rifa, i) => (
                  <TarjetaRifa key={rifa.rifaId} rifa={rifa} turno={i} />
                ))}
              </Carrusel>
              <div className="mt-4 text-center">
                <Button to="/explorar">
                  Ver todo el catálogo <ArrowRight />
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      <Pasos />
      {rifas.length > 0 && <Juegos rifas={rifas} />}
      {premios.length > 2 && <Vitrina3D premios={premios} />}
      {metricas && <Impacto metricas={metricas} causas={listaCausas} />}
      {listaCausas.length > 0 && <CausasInicio causas={listaCausas} />}
      {rifas.length > 1 && <Agenda rifas={rifas.slice(0, EN_AGENDA)} />}
      <Simulador rifas={rifas} />
      <Novedades />

      {sorteos.length > 0 && (
        <section className="tono-verde seccion">
          <Titulo
            etiqueta="Últimos sorteos"
            icon={Trophy}
            titulo="Ya salieron"
            resalte="estos números"
          />
          <div className="revelar mt-7 grid gap-4 lg:grid-cols-2 lg:*:odd:last:col-span-2">
            {sorteos.map((sorteo, i) => (
              <TarjetaSorteo key={sorteo.sorteoId} sorteo={sorteo} turno={i} />
            ))}
          </div>
          <div className="mt-6 text-center">
            <Button to="/sorteos">
              Ver sorteos y ganadores <ArrowRight />
            </Button>
          </div>
        </section>
      )}

      <Apoyo />
      <Collage />
      <Dudas />
      <Cierre />
      <Bienvenida />
    </>
  );
}
