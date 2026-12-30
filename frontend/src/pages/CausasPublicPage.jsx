import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HeartHandshake, Megaphone, SearchX, Ticket } from 'lucide-react';
import { TarjetaCausa } from '../components/causas/TarjetaCausa.jsx';
import { CaminoAporte } from '../components/paginas/CaminoAporte.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { MetaComun } from '../components/paginas/MetaComun.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Fichas } from '../components/ui/Fichas.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { TEMAS_CAUSA, temaCausa } from '../datos/causas.js';
import { FOTOS } from '../datos/fotos.js';
import { getCausasPublicas } from '../features/rifas/publicApi.js';

export function CausasPublicPage() {
  const [tema, setTema] = useState('todas');
  const consulta = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });
  const causas = consulta.data?.items ?? [];
  const visibles = causas.filter((c) => tema === 'todas' || temaCausa(c).id === tema);
  const fichas = TEMAS_CAUSA.map(({ id, texto, icono }) => ({
    id,
    texto,
    icon: icono,
    cantidad: causas.filter((c) => temaCausa(c).id === id).length,
  })).filter(({ cantidad }) => cantidad > 0);

  return (
    <>
      <Portada
        titulo="Causas que"
        resalte="necesitan tu suerte"
        miga="Causas solidarias"
        icon={HeartHandshake}
        foto={FOTOS.voluntarios}
        texto="Conoce a quién ayuda cada rifa, cuál es su meta y cuánto se ha recaudado con pagos verificados."
      />

      <section className="tono-petroleo seccion">
        <Titulo etiqueta="Causas solidarias" icon={HeartHandshake} titulo="Elige" resalte="a quién ayudar" />
        <div className="mt-6 space-y-5">
          {consulta.isPending && <CardGridSkeleton />}
          {consulta.isError && <ErrorState onRetry={consulta.refetch} />}
          {consulta.isSuccess && causas.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="Todavía no hay causas publicadas"
              description="Pronto verás aquí los primeros proyectos."
              action={<Button to="/organizar">Proponer una causa</Button>}
            />
          )}
          {causas.length > 0 && (
            <>
              <Fichas
                etiqueta="Tema de la causa"
                fichas={[
                  { id: 'todas', texto: 'Todas', icon: HeartHandshake, cantidad: causas.length },
                  ...fichas,
                ]}
                activa={tema}
                onChange={setTema}
              />
              <div
                key={tema}
                className="escalonado flex flex-wrap justify-center gap-4 *:w-full sm:*:w-[calc(50%-0.5rem)] lg:*:w-[calc((100%-2rem)/3)]"
              >
                {visibles.map((causa) => (
                  <TarjetaCausa key={causa.causaId} causa={causa} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {causas.length > 0 && <MetaComun causas={causas} />}
      <CaminoAporte />

      <Llamado
        titulo="Un número puede"
        resalte="cambiar una vida"
        texto="Elige una rifa abierta o propón la tuya para una causa que conozcas."
        acciones={[
          { texto: 'Ver las rifas', to: '/explorar', icon: Ticket },
          { texto: 'Proponer una causa', to: '/organizar', icon: Megaphone },
        ]}
      />
    </>
  );
}
