import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Newspaper } from 'lucide-react';
import { getNovedades } from '../../features/novedades/novedadesApi.js';
import { TarjetaNovedad } from '../novedades/TarjetaNovedad.jsx';
import { Button } from '../ui/Button.jsx';
import { Carrusel } from '../ui/Carrusel.jsx';
import { Titulo } from '../ui/Titulo.jsx';

/** Últimas novedades de las causas. No ocupa sitio mientras no haya ninguna. */
export function Novedades() {
  const { data } = useQuery({
    queryKey: ['novedades', 'inicio'],
    queryFn: () => getNovedades({ limit: 9 }),
  });
  if (!data?.items.length) return null;

  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="Novedades" icon={Newspaper} titulo="Lo que cuentan" resalte="las causas" />
      <div className="revelar mt-6">
        <Carrusel etiqueta="Novedades de las causas">
          {data.items.map((novedad) => (
            <TarjetaNovedad key={novedad.novedadId} novedad={novedad} />
          ))}
        </Carrusel>
        <div className="mt-4 text-center">
          <Button to="/novedades">
            Ver todas las novedades <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
