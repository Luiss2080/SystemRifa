import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, ListTodo } from 'lucide-react';
import { EventosDia } from '../../components/calendario/EventosDia.jsx';
import { diaDe, grillaMes, moverMes, nombreDia, nombreMes, TIPOS } from '../../components/calendario/fechas.js';
import { MesCalendario } from '../../components/calendario/MesCalendario.jsx';
import { PanelCard, PanelHero, PanelKpiGrid } from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getCalendarioApi } from '../../features/panel/panelApi.js';

const COLOR_TIPO = { INICIO: 'verde', CIERRE: 'ambar', SORTEO: 'petroleo', RESERVA: 'rosa' };
const conMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

export function CalendarioPage() {
  const { esAdmin } = useAuth();
  const hoy = diaDe(Date.now());
  const [mes, setMes] = useState(() => moverMes(hoy, 0));
  const [soloTipo, setSoloTipo] = useState(null);
  const [elegido, setElegido] = useState(null);
  const { dias, rango } = useMemo(() => grillaMes(mes), [mes]);

  const { data, isError, refetch } = useQuery({
    queryKey: ['gestion', 'calendario', mes],
    queryFn: () => getCalendarioApi(rango),
    placeholderData: keepPreviousData,
  });

  const { porDia, delMes } = useMemo(() => {
    const mapa = new Map();
    const propios = [];
    for (const evento of data?.items ?? []) {
      const dia = diaDe(evento.fecha);
      if (dia.slice(0, 7) === mes.slice(0, 7)) propios.push(evento);
      if (soloTipo && evento.tipo !== soloTipo) continue;
      mapa.set(dia, [...(mapa.get(dia) ?? []), evento]);
    }
    return { porDia: mapa, delMes: propios };
  }, [data, mes, soloTipo]);

  if (isError) return <ErrorState onRetry={refetch} />;

  const agenda = [...porDia].filter(([dia]) => dia.slice(0, 7) === mes.slice(0, 7));
  const titulo = conMayuscula(nombreMes(mes));

  return (
    <>
      <PanelHero
        icon={CalendarDays}
        sobre="Campañas"
        title="Calendario"
        resalte="de rifas"
        subtitle={
          esAdmin
            ? 'Inicios, cierres, sorteos y reservas por vencer de todas las rifas.'
            : 'Inicios, cierres, sorteos y reservas por vencer de tus rifas.'
        }
        actions={
          <div className="flex items-center gap-1.5 sm:gap-2 max-sm:[&_button]:px-3">
            <Button variant="vidrio" onClick={() => setMes(moverMes(mes, -1))} aria-label="Mes anterior">
              <ChevronLeft />
            </Button>
            <strong className="min-w-32 text-center max-sm:text-sm font-titulo font-extrabold" aria-live="polite">
              {titulo}
            </strong>
            <Button variant="vidrio" onClick={() => setMes(moverMes(mes, 1))} aria-label="Mes siguiente">
              <ChevronRight />
            </Button>
            <Button variant="amber" onClick={() => setMes(moverMes(hoy, 0))} disabled={mes === moverMes(hoy, 0)}>
              Hoy
            </Button>
          </div>
        }
      />
      <PanelKpiGrid
        items={Object.entries(TIPOS).map(([tipo, { plural, icon }]) => ({
          label: plural,
          value: delMes
            .filter((e) => e.tipo === tipo)
            .reduce((n, e) => n + (e.cantidad ?? 1), 0),
          icon,
          accent: COLOR_TIPO[tipo],
          trendText: tipo === 'RESERVA' ? 'Números que vencen' : 'En este mes',
        }))}
      />
      <div className="grid gap-3 lg:grid-cols-[2.2fr_1fr]">
        <PanelCard
          icon={CalendarRange}
          title={titulo}
          subtitle="Pulsa un día para ver sus fechas"
          accent="petroleo"
          className="max-lg:hidden"
        >
          <MesCalendario mes={mes} dias={dias} porDia={porDia} onElegir={setElegido} />
        </PanelCard>
        <PanelCard
          icon={ListTodo}
          title="Agenda del mes"
          subtitle="Hora de Bolivia"
          accent="verde"
        >
          <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Ver solo un tipo">
            {Object.entries(TIPOS).map(([tipo, { plural, punto }]) => (
              <button
                key={tipo}
                type="button"
                aria-pressed={soloTipo === tipo}
                onClick={() => setSoloTipo(soloTipo === tipo ? null : tipo)}
                className="flex items-center gap-1.5 rounded-full border border-tinta/15 px-2.5 py-1 text-xs font-bold transition hover:border-tinta/40 aria-pressed:bg-tinta aria-pressed:text-white"
              >
                <span className={`size-2 rounded-full ${punto}`} /> {plural}
              </button>
            ))}
          </div>
          {agenda.length > 0 ? (
            <div className="space-y-4 lg:max-h-[33rem] lg:overflow-y-auto lg:pr-1">
              {agenda.map(([dia, eventos]) => (
                <section key={dia}>
                  <h3
                    className={`mb-1.5 flex items-center gap-2 text-xs font-extrabold ${dia < hoy ? 'text-tinta/60' : ''}`}
                  >
                    {conMayuscula(nombreDia(dia))}
                    {dia === hoy && <span className="rounded-full bg-ambar px-2 py-0.5">Hoy</span>}
                  </h3>
                  <EventosDia eventos={eventos} />
                </section>
              ))}
            </div>
          ) : (
            <p className="m-auto flex flex-col items-center gap-2 py-8 text-center text-sm text-tinta/70">
              <CalendarDays className="size-9 animate-flotar text-verde" aria-hidden="true" />
              {soloTipo ? 'No hay fechas de este tipo en el mes.' : 'Este mes no tiene fechas.'}
            </p>
          )}
        </PanelCard>
      </div>
      {elegido && (
        <Modal
          open
          onClose={() => setElegido(null)}
          title={conMayuscula(nombreDia(elegido))}
          badge="Calendario"
          icon={CalendarDays}
          maxWidth="max-w-lg"
        >
          <EventosDia eventos={porDia.get(elegido) ?? []} />
        </Modal>
      )}
    </>
  );
}
