import { ChevronLeft, ChevronRight } from 'lucide-react';
import { diaDe, moverMes, semanasDe, textoFecha } from '../../utils/mes.js';
import { TIPOS } from './eventos.js';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/** Cuadrícula del mes. Cada día muestra lo que abre, cierra o se sortea. */
export function Mes({ mes, eventos, dia, onMes, onDia }) {
  const hoy = diaDe(Date.now());
  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-tinta/10">
      <header className="noche flex items-center justify-between px-4 py-3">
        <Paso icon={ChevronLeft} nombre="Mes anterior" onClick={() => onMes(moverMes(mes, -1))} />
        <h2 className="font-titulo text-xl font-extrabold first-letter:uppercase" aria-live="polite">
          {textoFecha(mes, { month: 'long', year: 'numeric' })}
        </h2>
        <Paso icon={ChevronRight} nombre="Mes siguiente" onClick={() => onMes(moverMes(mes, 1))} />
      </header>
      <div className="grid grid-cols-7 bg-petroleo/10 py-2 text-center text-xs font-extrabold text-petroleo-oscuro">
        {DIAS.map((nombre) => (
          <span key={nombre}>{nombre}</span>
        ))}
      </div>
      <div key={mes} className="grid animate-aparecer grid-cols-7 gap-1 p-2 sm:gap-1.5 sm:p-3">
        {semanasDe(mes).map((fecha) => {
          const delDia = eventos.filter((e) => e.dia === fecha);
          const elegido = fecha === dia;
          return (
            <button
              key={fecha}
              type="button"
              disabled={!delDia.length}
              aria-pressed={elegido}
              aria-label={`${textoFecha(fecha, { day: 'numeric', month: 'long' })}: ${delDia.length} fechas`}
              onClick={() => onDia(elegido ? null : fecha)}
              className={`flex min-h-13 flex-col gap-1 rounded-xl border p-1 text-left transition duration-300 sm:min-h-19 sm:p-1.5 ${
                elegido
                  ? 'border-petroleo bg-petroleo/15 shadow-lg ring-2 ring-petroleo'
                  : 'border-tinta/8 enabled:bg-nube enabled:hover:-translate-y-1 enabled:hover:shadow-md'
              } ${fecha.startsWith(mes) ? '' : 'opacity-40'}`}
            >
              <span
                className={`flex size-6 items-center justify-center rounded-full text-xs font-extrabold ${fecha === hoy ? 'bg-tinta text-white' : ''}`}
              >
                {Number(fecha.slice(8))}
              </span>
              <span className="flex w-full flex-wrap gap-1">
                {delDia.map(({ id, tipo, detalle }) => {
                  const { acento, icono: Icono, texto } = TIPOS[tipo];
                  return (
                    <span
                      key={id}
                      title={`${texto}: ${detalle}`}
                      className={`flex items-center gap-1 rounded-md bg-(--acento) p-0.5 text-[11px] font-bold text-(--sobre-acento) sm:p-1 ${acento} ${delDia.length === 1 ? 'sm:w-full' : ''}`}
                    >
                      <Icono className="size-3 shrink-0" aria-hidden="true" />
                      {delDia.length === 1 && <span className="truncate max-sm:hidden">{detalle}</span>}
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Paso({ icon: Icono, nombre, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={nombre}
      className="flex size-10 items-center justify-center rounded-full bg-white/12 transition hover:scale-110 hover:bg-ambar hover:text-tinta"
    >
      <Icono className="size-5" />
    </button>
  );
}
