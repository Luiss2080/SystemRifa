import { useState } from 'react';
import { Calculator, Coins, Gift, HeartHandshake } from 'lucide-react';
import { formatearBs } from '../../utils/format.js';
import { Titulo } from '../ui/Titulo.jsx';

const CONTROLES = [
  { id: 'cantidad', texto: 'Cantidad de números', min: 20, max: 1000, step: 10, ver: (v) => v },
  { id: 'precio', texto: 'Precio de cada número', min: 5, max: 100, step: 5, ver: formatearBs },
  { id: 'vendido', texto: 'Parte que esperas vender', min: 10, max: 100, step: 5, ver: (v) => `${v}%` },
  { id: 'premios', texto: 'Costo de los premios', min: 0, max: 10000, step: 100, ver: formatearBs },
];

/** Estima cuánto quedaría para la causa según precio, cantidad, venta y premios. */
export function CalculadoraCampana() {
  const [valores, setValores] = useState({ cantidad: 200, precio: 20, vendido: 80, premios: 800 });
  const vendidos = Math.round((valores.cantidad * valores.vendido) / 100);
  const ingreso = vendidos * valores.precio;
  const paraCausa = Math.max(0, ingreso - valores.premios);
  const parte = ingreso ? (paraCausa / ingreso) * 100 : 0;
  const minimo = Math.ceil(valores.premios / valores.precio);

  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="Calculadora" icon={Calculator} titulo="¿Cuánto" resalte="puedes recaudar?" />
      <div className="revelar mt-7 grid overflow-hidden rounded-3xl bg-white shadow-xl shadow-tinta/15 lg:grid-cols-2">
        <div className="flex flex-col justify-center gap-5 p-5 sm:p-7">
          {CONTROLES.map(({ id, texto, ver, ...rango }) => (
            <label key={id} className="block">
              <span className="flex items-baseline justify-between gap-3 text-sm font-bold">
                {texto}
                <strong className="rounded-full bg-ambar px-3 py-0.5 font-extrabold tabular-nums">
                  {ver(valores[id])}
                </strong>
              </span>
              <input
                type="range"
                {...rango}
                value={valores[id]}
                onChange={(e) => setValores({ ...valores, [id]: Number(e.target.value) })}
                className="mt-2 w-full cursor-pointer accent-ambar"
              />
            </label>
          ))}
        </div>
        <div className="noche relative isolate flex flex-col justify-center gap-4 p-5 sm:p-7">
          <p className="flex items-center gap-2 text-sm font-bold text-white/85">
            <HeartHandshake className="size-5 text-ambar" aria-hidden="true" /> Quedaría para la causa
          </p>
          <p className="font-titulo text-4xl font-extrabold text-ambar tabular-nums sm:text-5xl" aria-live="polite">
            {formatearBs(paraCausa)}
          </p>
          <div className="flex h-5 gap-0.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
            <span className="bg-verde transition-[width] duration-500" style={{ width: `${parte}%` }} />
            <span className="flex-1 bg-white/35" />
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {[
              [Coins, 'Ingreso por ventas', formatearBs(ingreso), `${vendidos} números vendidos`],
              [
                Gift,
                'Para cubrir premios',
                `${minimo} números`,
                minimo > valores.cantidad
                  ? 'No alcanza: baja el costo o sube el precio'
                  : 'Es lo mínimo que debes vender',
              ],
            ].map(([Icono, nombre, valor, nota]) => (
              <li key={nombre} className="rounded-2xl bg-white p-4 text-tinta">
                <span className="flex items-center gap-2 text-xs font-bold text-tinta/70">
                  <Icono className="size-4 text-ambar-oscuro" aria-hidden="true" /> {nombre}
                </span>
                <strong className="mt-1 block font-titulo text-xl font-extrabold tabular-nums">{valor}</strong>
                <span className="text-xs text-tinta/70">{nota}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-white/75">
            Cálculo referencial. No incluye la tarifa de publicación, si corresponde.
          </p>
        </div>
      </div>
    </section>
  );
}
