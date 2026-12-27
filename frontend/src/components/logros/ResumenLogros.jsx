import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLogros } from '../../hooks/useLogros.js';
import { Chispas } from '../ui/Adornos.jsx';

const MEDALLAS = 5;
const COLORES = ['bg-verde text-tinta', 'bg-ambar text-tinta', 'bg-petroleo text-white'];

/** Franja del resumen con el nivel, las medallas ganadas y la más cercana. */
export function ResumenLogros() {
  const { resumen } = useLogros();
  if (!resumen) return null;
  const { logros, conseguidos, total, nivel, cercano } = resumen;
  const Icono = nivel.icono;
  const ganados = logros.filter((l) => l.conseguido).slice(0, MEDALLAS);

  return (
    <Link
      to="/mis-logros"
      className="noche group relative isolate flex animate-aparecer flex-wrap items-center gap-x-5 gap-y-3 overflow-hidden rounded-2xl p-4 shadow-lg shadow-tinta/15 transition hover:-translate-y-0.5"
    >
      <Chispas />
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ambar text-tinta transition duration-500 group-hover:rotate-12">
        <Icono className="size-6" aria-hidden="true" />
      </span>
      <span className="min-w-36 flex-1">
        <span className="block text-[11px] font-extrabold tracking-widest text-ambar uppercase">
          Nivel solidario
        </span>
        <strong className="font-titulo text-lg leading-tight font-extrabold">{nivel.nombre}</strong>
        <span className="block text-xs text-white/85">
          {conseguidos} de {total} insignias
        </span>
      </span>
      {ganados.length > 0 && (
        <span className="flex -space-x-2">
          {ganados.map(({ id, titulo, icono: Medalla }, i) => (
            <span
              key={id}
              title={titulo}
              className={`flex size-10 animate-saltar items-center justify-center rounded-full ring-2 ring-tinta ${COLORES[i % 3]}`}
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <Medalla className="size-4.5" aria-hidden="true" />
            </span>
          ))}
        </span>
      )}
      {cercano && (
        <span className="min-w-48 flex-1 text-xs">
          <span className="flex justify-between gap-2">
            <span className="text-white/85">
              La más cerca: <strong className="text-white">{cercano.titulo}</strong>
            </span>
            <strong className="tabular-nums">{Math.round(cercano.avance * 100)}%</strong>
          </span>
          <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-white/20">
            <span
              className="block h-full origin-left animate-avance rounded-full bg-ambar [animation-duration:900ms]"
              style={{ width: `${cercano.avance * 100}%` }}
            />
          </span>
        </span>
      )}
      <span className="flex items-center gap-1.5 text-xs font-extrabold text-ambar">
        Ver mis logros
        <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}
