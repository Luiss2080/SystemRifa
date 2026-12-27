import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarClock, Ticket, Trophy } from 'lucide-react';
import { CausasInicio } from '../components/inicio/Causas.jsx';
import { Cierre } from '../components/inicio/Cierre.jsx';
import { Comparativa } from '../components/inicio/Comparativa.jsx';
import { Dudas } from '../components/inicio/Dudas.jsx';
import { Pasos } from '../components/inicio/Pasos.jsx';
import { PortadaInicio } from '../components/inicio/Portada.jsx';
import { Simulador } from '../components/inicio/Simulador.jsx';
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

export function InicioPage() {
  const resumen = useQuery({ queryKey: ['resumen-publico'], queryFn: getResumenPublico });
  const causas = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });
  const catalogo = useQuery({
    queryKey: ['catalogo', 'inicio'],
    queryFn: () => getCatalogoRifas({ page: 1, limit: 9 }),
  });
  const rifas = catalogo.data?.items ?? [];
  const sorteos = resumen.data?.ultimosSorteos ?? [];

  return (
    <>
      <PortadaInicio metricas={resumen.data?.metricas} rifas={rifas} />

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
      {causas.data?.items.length > 0 && <CausasInicio causas={causas.data.items} />}
      <Simulador rifas={rifas} />

      {sorteos.length > 0 && (
        <section className="tono-verde seccion">
          <Titulo
            etiqueta="Últimos sorteos"
            icon={Trophy}
            titulo="Ya salieron"
            resalte="estos números"
          />
          <div className="revelar mt-7 grid gap-4 lg:grid-cols-2">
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

      <Comparativa />
      <Dudas />
      <Cierre />
    </>
  );
}
