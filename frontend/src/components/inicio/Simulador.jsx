import { useState } from 'react';
import { ArrowRight, Calculator, Percent, Ticket, Wallet } from 'lucide-react';
import { formatearBs, multiplicarMontoBs } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Fichas } from '../ui/Fichas.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const MAXIMO = 10;

/** Calcula cuánto cuesta y qué probabilidad da jugar varios números en una rifa abierta. */
export function Simulador({ rifas }) {
  const opciones = rifas.slice(0, 3);
  const [elegida, setElegida] = useState(null);
  const [cantidad, setCantidad] = useState(3);
  const rifa = opciones.find((r) => r.rifaId === elegida) || opciones[0];
  if (!rifa) return null;

  const probabilidad = (cantidad / rifa.cantidadTickets) * 100;
  const datos = [
    [Wallet, 'Aportas', formatearBs(multiplicarMontoBs(rifa.precioTicket, cantidad))],
    [
      Percent,
      'Probabilidad por premio',
      `${probabilidad.toLocaleString('es-BO', { maximumFractionDigits: 1 })}%`,
    ],
    [Ticket, 'Números libres', rifa.ticketsDisponibles],
  ];

  return (
    <section className="noche seccion relative isolate overflow-hidden">
      <Titulo
        oscuro
        etiqueta="Simulador"
        icon={Calculator}
        titulo="Haz tus cuentas"
        resalte="antes de jugar"
      />
      <div className="revelar mx-auto mt-7 grid max-w-5xl grid-cols-1 gap-4 rounded-3xl border border-white/20 bg-white/8 p-4 backdrop-blur-sm sm:p-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex min-w-0 flex-col justify-center gap-5">
          <Fichas
            etiqueta="Rifa"
            fichas={opciones.map((r) => ({
              id: r.rifaId,
              texto: r.premios?.[0]?.nombre.split(' ').slice(0, 2).join(' ') || r.nombre,
            }))}
            activa={rifa.rifaId}
            onChange={setElegida}
          />
          <label className="block text-center">
            <span className="text-sm text-white/80">Quiero jugar</span>
            <span className="block font-titulo text-6xl font-extrabold text-ambar tabular-nums">
              {cantidad}
            </span>
            <span className="text-sm text-white/80">{cantidad === 1 ? 'número' : 'números'}</span>
            <input
              type="range"
              min={1}
              max={MAXIMO}
              value={cantidad}
              onChange={(e) => setCantidad(Number(e.target.value))}
              className="mt-3 w-full cursor-pointer accent-ambar"
            />
          </label>
        </div>
        <div className="flex min-w-0 flex-col gap-2.5">
          {datos.map(([Icono, nombre, valor]) => (
            <div key={nombre} className="flex items-center gap-3 rounded-2xl bg-white p-3 text-tinta">
              <span className="flex size-11 items-center justify-center rounded-xl bg-ambar">
                <Icono className="size-5" aria-hidden="true" />
              </span>
              <span className="flex-1 text-sm font-semibold text-tinta/75">{nombre}</span>
              <strong key={valor} className="animate-aparecer font-titulo text-xl font-extrabold tabular-nums">
                {valor}
              </strong>
            </div>
          ))}
          <Button to={`/rifas/${rifa.rifaId}`} className="mt-1 h-12 w-full text-center">
            Elegir en «{rifa.nombre}» <ArrowRight />
          </Button>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-white/70">
        Cálculo con todos los números de la rifa. Si se venden menos, tu probabilidad sube.
      </p>
    </section>
  );
}
