import { Link } from 'react-router-dom';
import { HandCoins, PiggyBank, Scale } from 'lucide-react';
import { aCentavos, deCentavos, formatearBs, formatearFechaCorta, sumarMontosBs } from '../../utils/format.js';
import { Contador } from '../ui/Contador.jsx';
import { Titulo } from '../ui/Titulo.jsx';

/** Compara lo recaudado con lo que cada novedad declara haber usado. */
export function UsoDinero({ causa, novedades }) {
  const gastos = novedades.filter((n) => n.montoUsado);
  if (!gastos.length) return null;
  const usado = sumarMontosBs(gastos.map((n) => n.montoUsado));
  const saldo = aCentavos(causa.recaudado) - aCentavos(usado);
  const mayor = Math.max(...gastos.map((n) => aCentavos(n.montoUsado)));
  const cifras = [
    { texto: 'Recaudado', valor: causa.recaudado, icono: PiggyBank, color: 'bg-verde text-tinta' },
    { texto: 'Uso informado', valor: usado, icono: HandCoins, color: 'bg-ambar text-tinta' },
    {
      texto: saldo < 0 ? 'Usado por encima de lo recaudado' : 'Por informar',
      valor: deCentavos(Math.abs(saldo)),
      icono: Scale,
      color: 'bg-petroleo text-white',
    },
  ];

  return (
    <section className="noche seccion relative isolate overflow-hidden">
      <Titulo oscuro etiqueta="Transparencia" icon={HandCoins} titulo="Cómo se usó" resalte="el dinero" />
      <dl className="revelar mt-7 grid gap-3 sm:grid-cols-3">
        {cifras.map(({ texto, valor, icono: Icono, color }) => (
          <div key={texto} className={`flex items-center gap-3.5 rounded-2xl p-4 shadow-xl ${color}`}>
            <Icono className="size-9 shrink-0" aria-hidden="true" />
            <div className="flex min-w-0 flex-col-reverse">
              <dt className="text-xs font-semibold">{texto}</dt>
              <dd className="font-titulo text-2xl leading-tight font-extrabold">
                <Contador valor={formatearBs(valor)} />
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <ol className="revelar mt-3 grid gap-2.5 rounded-3xl border border-white/20 bg-white/8 p-4 backdrop-blur-sm">
        {gastos.map((n) => (
          <li key={n.novedadId} className="min-w-0">
            <Link
              to={`/novedades?ver=${n.novedadId}`}
              className="group block rounded-2xl bg-white p-3.5 text-tinta transition hover:shadow-xl"
            >
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <strong className="min-w-0 truncate font-extrabold group-hover:text-petroleo">{n.titulo}</strong>
                <strong className="shrink-0 tabular-nums">{formatearBs(n.montoUsado)}</strong>
              </span>
              <span className="mt-2 flex items-center gap-3 text-xs text-tinta/65">
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-tinta/10">
                  <span
                    className="block h-full origin-left animate-avance rounded-full bg-ambar [animation-duration:900ms]"
                    style={{ width: `${(aCentavos(n.montoUsado) / mayor) * 100}%` }}
                  />
                </span>
                {formatearFechaCorta(n.creadoEn)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-center text-xs text-white/75">
        Lo recaudado suma pagos confirmados. El uso lo informa quien publica cada novedad.
      </p>
    </section>
  );
}
