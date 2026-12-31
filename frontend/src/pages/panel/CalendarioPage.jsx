import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, ListTodo } from 'lucide-react';
import { EventosDia } from '../../components/calendario/EventosDia.jsx';
import { diaDe, grillaMes, moverMes, nombreDia, nombreMes, TIPOS } from '../../components/calendario/fechas.js';
import { MesCalendario } from '../../components/calendario/MesCalendario.jsx';
import { PanelCard, PanelFilterBar, PanelHero, PanelKpiGrid } from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getCalendarioApi } from '../../features/panel/panelApi.js';
import { useEstadoUrl } from '../../hooks/useEstadoUrl.js';
import { formatearFecha, parteDe } from '../../utils/format.js';

const COLOR_TIPO = { INICIO: 'verde', CIERRE: 'ambar', SORTEO: 'petroleo', RESERVA: 'rosa' };
const MESES_VECINOS = [-3, -2, -1, 0, 1, 2, 3];
const conMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

const CSV = [
  { label: 'Fecha', csv: (e) => formatearFecha(e.fecha) },
  { label: 'Tipo', csv: (e) => TIPOS[e.tipo].texto ?? TIPOS[e.tipo].plural },
  { label: 'Rifa', csv: (e) => e.rifa?.nombre ?? e.nombre },
  { label: 'Cantidad', csv: (e) => e.cantidad ?? 1 },
];

export function CalendarioPage() {
  const { esAdmin } = useAuth();
  const hoy = diaDe(Date.now());
  const [inicial] = useState(() => ({ mes: moverMes(hoy, 0), tipo: '' }));
  const [elegida, setElegida] = useEstadoUrl(inicial);
  const mes = /^\d{4}-\d{2}/.test(elegida.mes) ? elegida.mes : inicial.mes;
  const soloTipo = elegida.tipo in TIPOS ? elegida.tipo : '';
  const setMes = (nuevo) => setElegida((e) => ({ ...e, mes: nuevo }));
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
  const eventosDe = (tipo) => delMes.filter((e) => e.tipo === tipo);
  const cuantos = (tipo) => eventosDe(tipo).reduce((n, e) => n + (e.cantidad ?? 1), 0);
  const enTipo = (tipo) => eventosDe(tipo).length;

  return (
    <>
      <PanelHero
        icon={CalendarDays}
        title="Calendario"
        resalte="de rifas"
        subtitle={
          esAdmin
            ? 'Inicios, cierres, sorteos y reservas por vencer de todas las rifas.'
            : 'Inicios, cierres, sorteos y reservas por vencer de tus rifas.'
        }
        actions={
          <div className="flex items-center gap-1.5 sm:gap-2 max-sm:[&_button]:px-3">
            <Button variant="secondary" onClick={() => setMes(moverMes(mes, -1))} aria-label="Mes anterior">
              <ChevronLeft />
            </Button>
            <strong className="min-w-32 text-center max-sm:text-sm font-titulo font-extrabold" aria-live="polite">
              {titulo}
            </strong>
            <Button variant="secondary" onClick={() => setMes(moverMes(mes, 1))} aria-label="Mes siguiente">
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
          value: cuantos(tipo),
          icon,
          accent: COLOR_TIPO[tipo],
          trendText: `${enTipo(tipo)} de ${delMes.length} fechas`,
          texto: tipo === 'RESERVA' ? 'Números que vencen en el mes' : `En ${nombreMes(mes)}`,
          parte: parteDe(enTipo(tipo), delMes.length),
        }))}
      />
      <PanelFilterBar
        descripcion="Elige el mes y el tipo de fecha. El enlace guarda la vista que elegiste."
        hasActiveFilters={elegida !== inicial}
        onResetFilters={() => setElegida(inicial)}
        conteos={{ '': delMes.length, ...Object.fromEntries(Object.keys(TIPOS).map((tipo) => [tipo, eventosDe(tipo).length])) }}
        csv={{ nombre: 'calendario', columnas: CSV, filas: soloTipo ? eventosDe(soloTipo) : delMes }}
        selects={[
          {
            label: 'Tipo',
            pestana: true,
            value: soloTipo,
            onChange: (tipo) => setElegida((e) => ({ ...e, tipo })),
            options: [
              { value: '', label: 'Todas' },
              ...Object.entries(TIPOS).map(([value, { plural }]) => ({ value, label: plural })),
            ],
          },
          {
            label: 'Mes',
            value: mes,
            onChange: setMes,
            options: MESES_VECINOS.map((n) => moverMes(mes, n)).map((value) => ({
              value,
              label: conMayuscula(nombreMes(value)),
            })),
          },
        ]}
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
          datos={Object.entries(TIPOS)
            .map(([tipo, { plural, icon }]) => [icon, plural, (porDia.get(elegido) ?? []).filter((e) => e.tipo === tipo).length])
            .filter(([, , cantidad]) => cantidad > 0)}
        >
          <EventosDia eventos={porDia.get(elegido) ?? []} />
        </Modal>
      )}
    </>
  );
}
