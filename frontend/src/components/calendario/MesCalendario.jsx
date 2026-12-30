import { diaDe, nombreDia, TIPOS } from './fechas.js';

const SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const VISIBLES = 2;

function Dia({ dia, eventos, delMes, esHoy, onElegir }) {
  const vacio = eventos.length === 0;
  return (
    <button
      type="button"
      disabled={vacio}
      onClick={() => onElegir(dia)}
      aria-label={`${nombreDia(dia)}: ${vacio ? 'sin fechas' : `${eventos.length} en agenda`}`}
      className={`flex min-h-20 flex-col gap-1 rounded-xl border p-1.5 text-left transition duration-300 enabled:hover:-translate-y-0.5 enabled:hover:border-(--acento) enabled:hover:shadow-lg ${
        esHoy ? 'border-ambar bg-ambar/15' : vacio ? 'border-tinta/5 bg-nube' : 'border-tinta/15 bg-white shadow-xs'
      } ${delMes ? '' : 'opacity-45'}`}
    >
      <span
        className={`flex size-6 items-center justify-center rounded-full text-xs font-extrabold tabular-nums ${esHoy ? 'bg-ambar' : ''}`}
      >
        {Number(dia.slice(8))}
      </span>
      {eventos.slice(0, VISIBLES).map((e) => (
        <span
          key={`${e.tipo}-${e.rifaId}-${e.fecha}`}
          className={`flex w-full items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold ${TIPOS[e.tipo].suave}`}
        >
          <span className={`size-1.5 shrink-0 rounded-full ${TIPOS[e.tipo].punto}`} />
          <span className="truncate">{e.nombre}</span>
        </span>
      ))}
      {eventos.length > VISIBLES && (
        <span className="px-1.5 text-[10.5px] font-bold text-tinta/70">
          +{eventos.length - VISIBLES} más
        </span>
      )}
    </button>
  );
}

/** Mes completo. Cada día con fechas abre su detalle. */
export function MesCalendario({ mes, dias, porDia, onElegir }) {
  const hoy = diaDe(Date.now());
  return (
    <div className="grid flex-1 grid-cols-7 gap-1.5">
      {SEMANA.map((nombre) => (
        <span
          key={nombre}
          className="rounded-lg bg-(--acento)/12 py-1.5 text-center text-[11px] font-extrabold tracking-wider uppercase"
        >
          {nombre}
        </span>
      ))}
      {dias.map((dia) => (
        <Dia
          key={dia}
          dia={dia}
          eventos={porDia.get(dia) ?? []}
          delMes={dia.slice(0, 7) === mes.slice(0, 7)}
          esHoy={dia === hoy}
          onElegir={onElegir}
        />
      ))}
    </div>
  );
}
