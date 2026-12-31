import { useState } from 'react';
import { Award, HeartHandshake, Medal, Share2, Target, Ticket, Trophy } from 'lucide-react';
import { CompartirLogros } from '../components/logros/CompartirLogros.jsx';
import { Insignia } from '../components/logros/Insignia.jsx';
import { NivelSolidario } from '../components/logros/NivelSolidario.jsx';
import { PanelFilterBar, PanelHero, PanelKpiGrid } from '../components/panel/PanelKit.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState } from '../components/ui/Feedback.jsx';
import { CardGridSkeleton } from '../components/ui/Skeleton.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { useLogros } from '../hooks/useLogros.js';
import { useEstadoUrl } from '../hooks/useEstadoUrl.js';
import { parteDe, sinTildes } from '../utils/format.js';

const INICIAL = { grupo: 'todas', texto: '' };
const GRUPOS = [
  { value: 'todas', label: 'Todas' },
  { value: 'conseguidas', label: 'Conseguidas' },
  { value: 'faltan', label: 'Por lograr' },
];
const CSV = [
  { label: 'Insignia', csv: (l) => l.titulo },
  { label: 'Conseguida', csv: (l) => (l.conseguido ? 'Sí' : 'Todavía no') },
  { label: 'Avance', csv: (l) => `${Math.round(l.avance * 100)} %` },
];

export function MisLogrosPage() {
  const { usuario } = useAuth();
  const { consulta, actividad, resumen } = useLogros();
  const [filtros, setFiltros] = useEstadoUrl(INICIAL);
  const { grupo, texto } = filtros;
  const [compartir, setCompartir] = useState(false);

  if (consulta.isPending) return <CardGridSkeleton />;
  if (consulta.isError) return <ErrorState onRetry={consulta.refetch} />;

  const { logros, conseguidos, total, cercano } = resumen;
  const hallados = logros
    .map((logro, i) => ({ ...logro, turno: i }))
    .filter((l) => sinTildes(`${l.titulo} ${l.detalle ?? ''}`).includes(sinTildes(texto)));
  const de = (valor) => hallados.filter((l) => valor === 'todas' || l.conseguido === (valor === 'conseguidas'));
  const visibles = de(grupo);

  return (
    <>
      <PanelHero
        icon={Award}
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
          { label: 'Insignias', value: conseguidos, icon: Medal, trendText: `de ${total} disponibles`, texto: 'Ganadas con tu cuenta', parte: parteDe(conseguidos, total) },
          { label: 'Causas apoyadas', value: actividad.causas, icon: HeartHandshake, trendText: 'Con números confirmados', texto: 'Personas y proyectos distintos' },
          { label: 'Premios ganados', value: actividad.premios, icon: Trophy, trendText: 'En sorteos realizados', texto: 'Se registran al sortear' },
          { label: 'La más cerca', value: `${Math.round((cercano?.avance ?? 1) * 100)}%`, icon: Target, accent: 'verde', trendText: cercano?.titulo ?? 'Las tienes todas', texto: cercano ? 'Tu avance en esta insignia' : 'Nada por lograr', parte: cercano?.avance ?? 1 },
        ]}
      />
      <PanelFilterBar
        descripcion="Mira las que ya ganaste y las que te faltan."
        searchValue={texto}
        onSearchChange={(valor) => setFiltros((f) => ({ ...f, texto: valor }))}
        searchPlaceholder="Buscar una insignia"
        hasActiveFilters={Boolean(texto || grupo !== 'todas')}
        onResetFilters={() => setFiltros(INICIAL)}
        conteos={Object.fromEntries(GRUPOS.map(({ value }) => [value, de(value).length]))}
        csv={{ nombre: 'mis-logros', columnas: CSV, filas: visibles }}
        selects={[
          {
            label: 'Insignias',
            pestana: true,
            value: grupo,
            onChange: (valor) => setFiltros((f) => ({ ...f, grupo: valor })),
            options: GRUPOS,
          },
        ]}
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
          title={texto ? 'Ninguna insignia coincide' : conseguidos ? '¡Las tienes todas!' : 'Tu primera insignia te espera'}
          description={
            texto ? 'Prueba con otra palabra.' : conseguidos ? 'Conseguiste cada insignia disponible.' : 'Elige un número en una rifa abierta para empezar.'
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
