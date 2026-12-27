import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatearBs } from '../../utils/format.js';

const COLOR = { verde: '#10b981', ambar: '#f59e0b', petroleo: '#0e7490' };
const TINTA = '#06302b';

function Globo({ active, payload, formato }) {
  if (!active || !payload?.length) return null;
  const { name, value, payload: fila } = payload[0];
  return (
    <div className="rounded-xl bg-tinta px-3 py-2 text-xs text-white shadow-xl">
      <p className="font-bold">{fila.nombre || name}</p>
      <p className="tabular-nums">{formato ? formato(value) : value}</p>
    </div>
  );
}

/** Barras horizontales de dinero. `datos` es `[{ nombre, valor }]`. */
export function BarrasDinero({ datos, color = 'verde' }) {
  return (
    <>
      <ResponsiveContainer width="100%" height={Math.max(150, datos.length * 42)}>
        <BarChart data={datos} layout="vertical" margin={{ left: 12, right: 74, top: 4, bottom: 4 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="nombre"
            width={150}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11.5, fill: TINTA }}
          />
          <Tooltip cursor={{ fill: 'rgb(6 48 43 / 0.05)' }} content={<Globo formato={formatearBs} />} />
          <Bar
            dataKey="valor"
            fill={COLOR[color]}
            radius={[0, 4, 4, 0]}
            barSize={18}
            label={{
              position: 'right',
              fontSize: 11.5,
              fontWeight: 700,
              fill: TINTA,
              formatter: (v) => formatearBs(v).replace('.00', '').replace(' ', '\u00a0'),
            }}
          />
        </BarChart>
      </ResponsiveContainer>
      <table className="sr-only">
        <tbody>
          {datos.map(({ nombre, valor }) => (
            <tr key={nombre}>
              <th scope="row">{nombre}</th>
              <td>{formatearBs(valor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** Dona con el total al centro y leyenda con cifras. `datos` es `[{ nombre, valor, color }]`. */
export function Dona({ datos, unidad }) {
  const total = datos.reduce((suma, { valor }) => suma + valor, 0);
  return (
    <div className="flex flex-1 flex-wrap items-center justify-center gap-5">
      <div className="relative size-44">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={total ? datos : [{ nombre: 'Sin datos', valor: 1, vacio: true }]}
              dataKey="valor"
              nameKey="nombre"
              innerRadius="68%"
              outerRadius="100%"
              stroke="#fff"
              strokeWidth={2}
              startAngle={90}
              endAngle={-270}
            >
              {(total ? datos : [{ nombre: 'Sin datos' }]).map(({ nombre, color }) => (
                <Cell key={nombre} fill={COLOR[color] || '#dbe7e4'} />
              ))}
            </Pie>
            {total > 0 && <Tooltip content={<Globo />} />}
          </PieChart>
        </ResponsiveContainer>
        <p className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <strong className="font-titulo text-3xl leading-none font-extrabold tabular-nums">
            {total}
          </strong>
          <span className="text-xs text-tinta/65">{unidad}</span>
        </p>
      </div>
      <ul className="min-w-36 space-y-2 text-sm">
        {datos.map(({ nombre, valor, color }) => (
          <li key={nombre} className="flex items-center gap-2.5">
            <span className="size-3 rounded-sm" style={{ background: COLOR[color] }} />
            <span className="flex-1 text-tinta/75">{nombre}</span>
            <strong className="tabular-nums">{valor}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
