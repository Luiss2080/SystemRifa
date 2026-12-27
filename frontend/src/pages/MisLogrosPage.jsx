import { useState } from 'react';
import { Award, HeartHandshake, Lock, Medal, Share2, Target, Ticket, Trophy } from 'lucide-react';
import { CompartirLogros } from '../components/logros/CompartirLogros.jsx';
import { Insignia } from '../components/logros/Insignia.jsx';
import { NivelSolidario } from '../components/logros/NivelSolidario.jsx';
import { PanelHero, PanelKpiGrid } from '../components/panel/PanelKit.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { Fichas } from '../components/ui/Fichas.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { useLogros } from '../hooks/useLogros.js';

export function MisLogrosPage() {
  const { usuario } = useAuth();
  const { consulta, actividad, resumen } = useLogros();
  const [grupo, setGrupo] = useState('todas');
  const [compartir, setCompartir] = useState(false);

  if (consulta.isPending) return <CardGridSkeleton />;
  if (consulta.isError) return <ErrorState onRetry={consulta.refetch} />;

  const { logros, conseguidos, total, cercano } = resumen;
  const visibles = logros
    .map((logro, i) => ({ ...logro, turno: i }))
    .filter((l) => grupo === 'todas' || l.conseguido === (grupo === 'conseguidas'));

  return (
    <>
      <PanelHero
        icon={Award}
        sobre="Participar"
        title="Tus logros"
        resalte="solidarios"
        subtitle="Insignias que se ganan participando. Se calculan con la actividad de tu cuenta."
        actions={
          <Button to="/explorar" variant="amber" size="sm">
            <Ticket /> Sumar un número
          </Button>
        }
      />
      <NivelSolidario resumen={resumen}>
        <Button variant="claro" size="sm" onClick={() => setCompartir(true)}>
          <Share2 /> Compartir mi nivel
        </Button>
      </NivelSolidario>
      <PanelKpiGrid
        items={[
          { label: 'Insignias', value: conseguidos, parte: conseguidos / total, trendText: `de ${total} disponibles` },
          { label: 'Causas apoyadas', value: actividad.causas, icon: HeartHandshake, trendText: 'Con números confirmados' },
          { label: 'Premios ganados', value: actividad.premios, icon: Trophy, trendText: 'En sorteos realizados' },
          {
            label: 'La más cerca',
            value: cercano ? `${Math.round(cercano.avance * 100)}%` : '100%',
            icon: Target,
            accent: 'verde',
            trendText: cercano?.titulo ?? 'Las tienes todas',
          },
        ]}
      />
      <Fichas
        etiqueta="Insignias"
        fichas={[
          { id: 'todas', texto: 'Todas', icon: Medal, cantidad: total },
          { id: 'conseguidas', texto: 'Conseguidas', icon: Award, cantidad: conseguidos },
          { id: 'faltan', texto: 'Por lograr', icon: Lock, cantidad: total - conseguidos },
        ]}
        activa={grupo}
        onChange={setGrupo}
      />
      {visibles.length > 0 ? (
        <div key={grupo} className="escalonado grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibles.map((logro) => (
            <Insignia key={logro.id} logro={logro} turno={logro.turno} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Award}
          title={conseguidos ? '¡Las tienes todas!' : 'Tu primera insignia te espera'}
          description={
            conseguidos ? 'Conseguiste cada insignia disponible.' : 'Elige un número en una rifa abierta para empezar.'
          }
          action={!conseguidos && <Button to="/explorar">Ver rifas abiertas</Button>}
        />
      )}
      {compartir && (
        <CompartirLogros
          alias={usuario.alias}
          actividad={actividad}
          resumen={resumen}
          onClose={() => setCompartir(false)}
        />
      )}
    </>
  );
}
