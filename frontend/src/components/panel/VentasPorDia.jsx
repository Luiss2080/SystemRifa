import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, CalendarX2, TrendingUp } from 'lucide-react';
import { getVentasPorDiaApi } from '../../features/panel/panelApi.js';
import { formatearBs, sumarMontosBs } from '../../utils/format.js';
import { PanelCard } from './Hero.jsx';

const PERIODOS = [7, 14, 30, 90];
const VERDE = '#10b981';
const PETROLEO = '#0e7490';
const EJE = { axisLine: false, tickLine: false, tick: { fontSize: 11, fill: '#06302b' } };
const REJILLA = { vertical: false, stroke: 'rgb(6 48 43 / 0.1)' };

const fmtDia = new Intl.DateTimeFormat('es-BO', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const nombreDia = (fecha) => fmtDia.format(new Date(`${fecha}T00:00:00Z`));

function Globo({ active, payload, children }) {
  if (!active || !payload?.length) return null;
  const dia = payload[0].payload;
  return (
    <div className="rounded-xl bg-tinta px-3 py-2 text-xs text-white shadow-xl">
      <p className="font-bold">{nombreDia(dia.fecha)}</p>
      <p className="tabular-nums">{children(dia)}</p>
    </div>
  );
}

function Resumen({ cifras }) {
  return (
    <dl className="mb-3 flex flex-wrap gap-x-6 gap-y-2">
      {cifras.map(([nombre, valor]) => (
        <div key={nombre}>
          <dt className="text-xs text-tinta/70">{nombre}</dt>
          <dd className="font-titulo text-lg leading-tight font-extrabold">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Lo recaudado cada día y los números vendidos que se acumulan. Sin `rifaId` suma todas las visibles. */
export function VentasPorDia({ rifaId }) {
  const [dias, setDias] = useState(14);
  const { data, isError } = useQuery({
    queryKey: ['gestion', 'ventas', dias, rifaId],
    queryFn: () => getVentasPorDiaApi({ dias, rifaId }),
    placeholderData: keepPreviousData,
  });

  const { serie, numeros, mejor } = useMemo(() => {
    let acumulado = 0;
    let mayor = null;
    const filas = (data?.items ?? []).map((dia) => {
      acumulado += dia.numeros;
      const fila = { ...dia, valor: Number(dia.monto), acumulado };
      if (fila.valor > (mayor?.valor ?? 0)) mayor = fila;
      return fila;
    });
    return { serie: filas, numeros: acumulado, mejor: mayor };
  }, [data]);

  if (isError) return null;

  const total = sumarMontosBs(serie.map((d) => d.monto));
  const promedio = (numeros / Math.max(1, serie.length)).toLocaleString('es-BO', {
    maximumFractionDigits: 1,
  });
  const vacio = (
    <p className="m-auto flex flex-col items-center gap-3 py-8 text-center text-sm text-tinta/70">
      <span className="flex size-12 animate-flotar items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento) shadow-lg">
        <CalendarX2 className="size-6" aria-hidden="true" />
      </span>
      {data ? 'No hubo pagos confirmados en este período.' : 'Cargando…'}
    </p>
  );

  return (
    <div className="grid gap-3 xl:grid-cols-[1.5fr_1fr]">
      <PanelCard
        icon={BarChart3}
        title="Ventas por día"
        subtitle="Pagos confirmados, según la fecha del pago"
        accent="verde"
        actions={
          <div role="group" aria-label="Período" className="flex gap-1 rounded-full bg-tinta/5 p-1">
            {PERIODOS.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={n === dias}
                onClick={() => setDias(n)}
                className="rounded-full px-2.5 py-1 text-xs font-bold text-tinta/70 transition hover:text-tinta aria-pressed:bg-verde aria-pressed:text-tinta"
              >
                {n} días
              </button>
            ))}
          </div>
        }
      >
        {numeros > 0 ? (
          <>
            <Resumen
              cifras={[
                ['En el período', formatearBs(total)],
                ['Mejor día', mejor ? `${nombreDia(mejor.fecha)}: ${formatearBs(mejor.valor)}` : '—'],
              ]}
            />
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={serie} margin={{ left: 0, right: 4, top: 8, bottom: 0 }}>
                <CartesianGrid {...REJILLA} />
                <XAxis dataKey="fecha" tickFormatter={nombreDia} minTickGap={18} {...EJE} />
                <YAxis width={44} allowDecimals={false} {...EJE} />
                <Tooltip
                  cursor={{ fill: 'rgb(6 48 43 / 0.05)' }}
                  content={<Globo>{(d) => `${formatearBs(d.valor)} · números: ${d.numeros}`}</Globo>}
                />
                <Bar dataKey="valor" fill={VERDE} radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
            <table className="sr-only">
              <caption>Ventas por día</caption>
              <tbody>
                {serie.map((d) => (
                  <tr key={d.fecha}>
                    <th scope="row">{nombreDia(d.fecha)}</th>
                    <td>{formatearBs(d.valor)}</td>
                    <td>{d.numeros} números</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          vacio
        )}
      </PanelCard>
      <PanelCard
        icon={TrendingUp}
        title="Ritmo de venta"
        subtitle="Números pagados que se acumulan en el período"
        accent="petroleo"
      >
        {numeros > 0 ? (
          <>
            <Resumen cifras={[['Números', numeros], ['Promedio por día', promedio]]} />
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={serie} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid {...REJILLA} />
                <XAxis dataKey="fecha" tickFormatter={nombreDia} minTickGap={24} {...EJE} />
                <YAxis width={32} allowDecimals={false} {...EJE} />
                <Tooltip
                  cursor={{ stroke: 'rgb(6 48 43 / 0.3)' }}
                  content={<Globo>{(d) => `Acumulado: ${d.acumulado} · ese día: ${d.numeros}`}</Globo>}
                />
                <Area
                  dataKey="acumulado"
                  type="monotone"
                  stroke={PETROLEO}
                  strokeWidth={2}
                  fill={PETROLEO}
                  fillOpacity={0.12}
                  activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </>
        ) : (
          vacio
        )}
      </PanelCard>
    </div>
  );
}
