import { useQuery } from '@tanstack/react-query';
import { CalendarClock, Gift, PackageCheck, ShieldCheck, Ticket, Trophy, Users } from 'lucide-react';
import { Cifras } from '../components/paginas/Cifras.jsx';
import { Comprobador } from '../components/paginas/Comprobador.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { ProximaEnCerrar } from '../components/paginas/ProximaEnCerrar.jsx';
import { TarjetaRifa } from '../components/rifas/TarjetaRifa.jsx';
import { TarjetaSorteo } from '../components/sorteos/TarjetaSorteo.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Carrusel } from '../components/ui/Carrusel.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { FOTOS } from '../datos/fotos.js';
import { getCatalogoRifas, getResumenPublico } from '../features/rifas/publicApi.js';

export function SorteosPublicPage() {
  const resumen = useQuery({ queryKey: ['resumen-publico'], queryFn: getResumenPublico });
  const { data: catalogo } = useQuery({
    queryKey: ['catalogo', 'todas'],
    queryFn: () => getCatalogoRifas({ page: 1, limit: 100 }),
  });
  const sorteos = resumen.data?.ultimosSorteos ?? [];
  const metricas = resumen.data?.metricas;
  const [proxima, ...siguientes] = [...(catalogo?.items ?? [])].sort(
    (a, b) => new Date(a.fechaFin) - new Date(b.fechaFin)
  );

  let mensajeVacio = {
    titulo: 'No se encontraron sorteos',
    detalle: 'Prueba cambiando los términos de búsqueda o limpiando los filtros.',
  };
  if (isPending) {
    mensajeVacio = { titulo: 'Cargando sorteos...', detalle: 'Estamos consultando los resultados oficiales.' };
  } else if (isError) {
    mensajeVacio = {
      titulo: 'No se pudieron cargar los sorteos',
      detalle: 'Inténtalo de nuevo en unos minutos.',
    };
  } else if (sorteosBase.length === 0) {
    mensajeVacio = {
      titulo: 'Todavía no hay sorteos realizados',
      detalle: 'Cuando se realice el primer sorteo, su resultado y acta aparecerán aquí.',
    };
  }

  return (
    <>
      <Portada
        titulo="Sorteos a la vista,"
        resalte="ganadores reales"
        miga="Sorteos y ganadores"
        icon={Trophy}
        foto={FOTOS.sorteo}
        texto="Cada resultado publica el número, el premio y el alias de quien ganó. Nada más."
      />

      <section className="tono-verde seccion">
        <Titulo etiqueta="Resultados" icon={Trophy} titulo="Últimos" resalte="números ganadores" />
        <div className="mt-7 space-y-4">
          {resumen.isPending && <CardGridSkeleton count={2} className="lg:grid-cols-2" />}
          {resumen.isError && <ErrorState onRetry={resumen.refetch} />}
          {resumen.isSuccess && sorteos.length === 0 && (
            <EmptyState
              icon={CalendarClock}
              title="Aún no hay sorteos realizados"
              description="Cuando cierre la primera rifa, su resultado aparecerá aquí."
              action={<Button to="/explorar">Ver las rifas abiertas</Button>}
            />
          )}
          {sorteos.length > 0 && (
            <div className={`grid gap-4 ${sorteos.length > 1 ? 'lg:grid-cols-2' : 'mx-auto max-w-2xl'}`}>
              {sorteos.map((sorteo, i) => (
                <TarjetaSorteo key={sorteo.sorteoId} sorteo={sorteo} turno={i} />
              ))}
            </div>
          )}
          {metricas && (
            <Cifras
              items={[
                { icon: Trophy, valor: metricas.rifasFinalizadas, texto: 'Rifas sorteadas' },
                { icon: PackageCheck, valor: metricas.premiosEntregados, texto: 'Premios entregados' },
                { icon: Ticket, valor: metricas.ticketsVendidosTotal, texto: 'Números vendidos' },
                { icon: Users, valor: metricas.participantesActivos, texto: 'Cuentas activas' },
              ]}
            />
          )}
        </div>
      </section>

      {sorteos.length > 0 && <Comprobador sorteos={sorteos} />}

      {proxima && (
        <section className="tono-petroleo seccion">
          <Titulo etiqueta="Próximos sorteos" icon={CalendarClock} titulo="Todavía puedes" resalte="entrar a estos" />
          <div className="mt-7 space-y-5">
            <ProximaEnCerrar rifa={proxima} />
            {siguientes.length > 0 && (
              <Carrusel etiqueta="Próximos sorteos">
                {siguientes.slice(0, 8).map((rifa, i) => (
                  <TarjetaRifa key={rifa.rifaId} rifa={rifa} turno={i} />
                ))}
              </Carrusel>
            )}
          </div>
        </section>
      )}

      <Llamado
        titulo="¿Cómo se elige"
        resalte="al ganador?"
        texto="El sistema saca un número al azar entre los tickets pagados. Pruébalo tú."
        acciones={[
          { texto: 'Probar el sorteo', to: '/garantias', icon: ShieldCheck },
          { texto: 'Ver las rifas', to: '/explorar', icon: Gift },
        ]}
      />
    </>
  );
}
