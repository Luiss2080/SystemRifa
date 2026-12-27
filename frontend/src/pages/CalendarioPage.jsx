import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, CalendarSearch, Ticket, Trophy } from 'lucide-react';
import { BotonCalendario } from '../components/calendario/BotonCalendario.jsx';
import { reunirEventos, TIPOS } from '../components/calendario/eventos.js';
import { ListaEventos } from '../components/calendario/ListaEventos.jsx';
import { Mes } from '../components/calendario/Mes.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Fichas } from '../components/ui/Fichas.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { FOTOS } from '../datos/fotos.js';
import { getCatalogoRifas, getResumenPublico } from '../features/rifas/publicApi.js';
import { diaDe, mesActual, textoFecha } from '../utils/mes.js';

export function CalendarioPage() {
  const [mes, setMes] = useState(mesActual);
  const [dia, setDia] = useState(null);
  const [tipo, setTipo] = useState('todos');
  const catalogo = useQuery({
    queryKey: ['catalogo', 'todas'],
    queryFn: () => getCatalogoRifas({ page: 1, limit: 100 }),
  });
  const resumen = useQuery({ queryKey: ['resumen-publico'], queryFn: getResumenPublico });

  const rifas = catalogo.data?.items ?? [];
  const todos = reunirEventos(rifas, resumen.data?.ultimosSorteos ?? []);
  const eventos = todos.filter((e) => tipo === 'todos' || e.tipo === tipo);
  const hoy = diaDe(Date.now());
  const proximos = eventos.filter((e) => e.dia >= hoy);
  const lista = dia ? eventos.filter((e) => e.dia === dia) : (proximos.length ? proximos : eventos).slice(0, 6);

  return (
    <>
      <Portada
        titulo="Que ningún sorteo"
        resalte="te tome por sorpresa"
        miga="Calendario"
        icon={CalendarDays}
        foto={FOTOS.sorteo}
        texto="Mira cuándo abre, cierra o se sorteó cada rifa, y llévate las fechas a tu calendario."
      >
        {rifas.length > 0 && (
          <BotonCalendario rifas={rifas} variant="amber">
            Agendar todos los cierres
          </BotonCalendario>
        )}
      </Portada>
      <section className="tono-verde seccion">
        <Fichas
          etiqueta="Tipo de fecha"
          fichas={[
            { id: 'todos', texto: 'Todo', icon: CalendarDays, cantidad: todos.length },
            ...Object.entries(TIPOS).map(([id, { plural, icono }]) => ({
              id,
              texto: plural,
              icon: icono,
              cantidad: todos.filter((e) => e.tipo === id).length,
            })),
          ]}
          activa={tipo}
          onChange={(id) => {
            setTipo(id);
            setDia(null);
          }}
        />
        {catalogo.isPending && <CardGridSkeleton count={2} className="mt-5 lg:grid-cols-2" />}
        {catalogo.isError && <ErrorState onRetry={catalogo.refetch} />}
        {catalogo.isSuccess && (
          <div className="mt-5 grid items-start gap-5 *:min-w-0 lg:grid-cols-[1.5fr_1fr]">
            <div className="revelar entra-izquierda">
              <Mes
                mes={mes}
                eventos={eventos}
                dia={dia}
                onDia={setDia}
                onMes={(nuevo) => {
                  setMes(nuevo);
                  setDia(null);
                }}
              />
            </div>
            <div className="revelar entra-derecha">
              <div className="mb-3 flex min-h-9 items-center justify-between gap-2">
                <h2 className="font-titulo text-xl font-extrabold first-letter:uppercase">
                  {dia
                    ? textoFecha(dia, { weekday: 'long', day: 'numeric', month: 'long' })
                    : proximos.length
                      ? 'Lo que viene'
                      : 'Lo más reciente'}
                </h2>
                {dia && (
                  <Button size="sm" variant="secondary" onClick={() => setDia(null)}>
                    Ver todo
                  </Button>
                )}
              </div>
              {lista.length > 0 ? (
                <ListaEventos key={`${dia}-${tipo}`} eventos={lista} />
              ) : (
                <EmptyState
                  icon={CalendarSearch}
                  title="Sin fechas por ahora"
                  description="Cuando se publique una rifa, sus fechas aparecerán aquí."
                />
              )}
            </div>
          </div>
        )}
      </section>
      <Llamado
        titulo="Ya sabes la fecha,"
        resalte="falta tu número"
        texto="Elige entre las rifas abiertas o revisa los resultados publicados."
        acciones={[
          { texto: 'Ver las rifas', to: '/explorar', icon: Ticket },
          { texto: 'Ver los sorteos', to: '/sorteos', icon: Trophy },
        ]}
      />
    </>
  );
}
