import { CalendarCheck, Hourglass, PackageCheck, PartyPopper, Phone, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs, formatearFechaCorta } from '../../utils/format.js';
import { colorPanel } from '../panel/colores.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';

const DIAS_ESPERA = 7;
const diasDesde = (fecha) => Math.floor((Date.now() - new Date(fecha)) / 86_400_000);
const esperaLarga = (p) => diasDesde(p.fechaSorteo) >= DIAS_ESPERA;

const COLUMNAS = [
  {
    id: 'nuevas',
    titulo: 'Recién sorteados',
    detalle: 'Menos de 7 días',
    icon: PartyPopper,
    color: 'petroleo',
    vacio: 'No hay sorteos recientes por entregar.',
    cumple: (p) => !p.reclamado && !esperaLarga(p),
  },
  {
    id: 'espera',
    titulo: 'Esperan hace más tiempo',
    detalle: '7 días o más',
    icon: TriangleAlert,
    color: 'ambar',
    vacio: 'Nadie espera hace más de una semana.',
    cumple: (p) => !p.reclamado && esperaLarga(p),
  },
  {
    id: 'listas',
    titulo: 'Entregados',
    detalle: 'Con su registro',
    icon: PackageCheck,
    color: 'verde',
    vacio: 'Todavía no hay entregas registradas.',
    cumple: (p) => p.reclamado,
  },
];

function Entrega({ premio, color, onEntregar }) {
  const { ganador, rifa, reclamado } = premio;
  const Dibujo = dibujoPremio(premio.nombre);
  const IconoFecha = reclamado ? CalendarCheck : Hourglass;
  const dias = diasDesde(premio.fechaSorteo);
  return (
    <li className="group rounded-2xl border border-tinta/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-center gap-3">
        <Bolillo
          numero={premio.numeroTicketGanador}
          color={color}
          className="size-13 text-base transition duration-500 group-hover:rotate-[360deg]"
        />
        <div className="min-w-0 flex-1">
          <p className="leading-tight font-extrabold">{premio.nombre}</p>
          <Link
            to={`/organizador/rifas/${rifa.rifaId}`}
            className="block truncate text-xs text-tinta/70 underline-offset-2 hover:underline"
          >
            {rifa.nombre}
          </Link>
        </div>
        <Dibujo className="size-7 shrink-0 text-(--acento-texto)" strokeWidth={1.6} aria-hidden="true" />
      </div>
      <div className="mt-2.5 rounded-xl bg-(--acento)/12 px-3 py-2 text-xs">
        <p className="font-bold">
          {ganador?.nombre} <span className="font-semibold text-tinta/65">@{ganador?.alias}</span>
        </p>
        {reclamado && (
          <p className="mt-0.5 line-clamp-2 text-tinta/75">
            {premio.datosEntrega || 'Sin datos anotados'}
          </p>
        )}
        {!reclamado && ganador?.telefono && (
          <a
            href={`tel:${ganador.telefono}`}
            className="mt-0.5 inline-flex items-center gap-1.5 font-bold text-(--acento-texto) hover:underline"
          >
            <Phone className="size-3" aria-hidden="true" /> {ganador.telefono}
          </a>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-tinta/70">
        <span className="flex items-center gap-1.5">
          <IconoFecha className="size-3.5" aria-hidden="true" />
          {reclamado || dias < 1
            ? `Sorteo: ${formatearFechaCorta(premio.fechaSorteo)}`
            : `Espera hace ${dias} ${dias === 1 ? 'día' : 'días'}`}
        </span>
        {reclamado ? (
          <strong className="tabular-nums">{premio.valor && formatearBs(premio.valor)}</strong>
        ) : (
          <Button size="sm" onClick={() => onEntregar(premio)}>
            <PackageCheck /> Registrar entrega
          </Button>
        )}
      </div>
    </li>
  );
}

/** Premios sorteados en columnas, según lo que falta para entregarlos. */
export function TableroEntregas({ premios, onEntregar }) {
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {COLUMNAS.map(({ id, titulo, detalle, icon: Icono, color, vacio, cumple }) => {
        const propios = premios.filter(cumple);
        const tono = colorPanel(color);
        return (
          <section
            key={id}
            className={`flex flex-col overflow-hidden rounded-2xl border border-b-[3px] border-tinta/10 bg-(--acento)/10 shadow-sm ${tono.acento} ${tono.borde}`}
          >
            <header className="flex items-center gap-2.5 bg-(--acento) px-4 py-3 text-(--sobre-acento)">
              <Icono className="size-5 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <h2 className="text-sm leading-tight font-extrabold">{titulo}</h2>
                <p className="text-xs opacity-90">{detalle}</p>
              </div>
              <span className="flex size-8 items-center justify-center rounded-full bg-white text-sm font-extrabold text-tinta tabular-nums">
                {propios.length}
              </span>
            </header>
            {propios.length > 0 ? (
              <ul className="escalonado max-h-[38rem] space-y-2.5 overflow-y-auto p-3">
                {propios.map((premio) => (
                  <Entrega
                    key={premio.premioId}
                    premio={premio}
                    color={color}
                    onEntregar={onEntregar}
                  />
                ))}
              </ul>
            ) : (
              <p className="m-3 flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-(--acento)/60 bg-white px-4 py-6 text-center text-sm text-tinta/70">
                <Icono className="size-7 animate-flotar text-(--acento-texto)" aria-hidden="true" />
                {vacio}
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
