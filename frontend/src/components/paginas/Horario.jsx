import { CalendarClock } from 'lucide-react';
import { useAjustes } from '../../hooks/useAjustes.js';
import { atencionAhora, formatoHora, turnosDeSemana } from '../../utils/horario.js';
import { Titulo } from '../ui/Titulo.jsx';

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
/** La semana se muestra desde el lunes. */
const ORDEN = [1, 2, 3, 4, 5, 6, 0];

/** Horario semanal en barras, con el día de hoy marcado. */
export function Horario() {
  const { horario } = useAjustes().contacto;
  const { dia: hoy, abierto } = atencionAhora(horario);
  const turnos = turnosDeSemana(horario);
  const abiertos = turnos.filter(Boolean);
  const inicio = Math.min(...abiertos.map(([abre]) => abre));
  const largo = Math.max(...abiertos.map(([, cierra]) => cierra)) - inicio;

  return (
    <section className="tono-petroleo seccion">
      <Titulo etiqueta="Horario" icon={CalendarClock} titulo="Cuándo" resalte="te atendemos" />
      <div className="revelar mx-auto mt-7 max-w-4xl rounded-3xl bg-white p-5 shadow-xl shadow-tinta/15 sm:p-7">
        <p
          className={`mx-auto mb-4 flex w-fit items-center gap-2.5 rounded-full px-4 py-2 text-sm font-extrabold ${abierto ? 'bg-verde' : 'bg-ambar'}`}
        >
          <span className="size-2.5 animate-pulse rounded-full bg-tinta" aria-hidden="true" />
          {abierto ? 'Estamos atendiendo ahora' : 'Ahora está cerrado. Déjanos tu mensaje'}
        </p>
        <ul className="space-y-1.5">
          {ORDEN.map((dia) => {
            const turno = turnos[dia];
            return (
              <li
                key={dia}
                aria-current={dia === hoy ? 'date' : undefined}
                className="flex items-center gap-2 rounded-xl px-2 py-1.5 aria-[current=date]:bg-ambar/25"
              >
                <strong className="w-20 shrink-0 text-sm font-extrabold">{DIAS[dia]}</strong>
                <span className="relative h-7 flex-1 rounded-lg bg-petroleo/10">
                  {turno ? (
                    <span
                      className="absolute inset-y-0 flex origin-left animate-avance items-center justify-center rounded-lg bg-petroleo text-xs font-bold whitespace-nowrap text-white [animation-duration:900ms]"
                      style={{
                        left: `${((turno[0] - inicio) / largo) * 100}%`,
                        width: `${((turno[1] - turno[0]) / largo) * 100}%`,
                      }}
                    >
                      {formatoHora(turno[0])} a {formatoHora(turno[1])}
                    </span>
                  ) : (
                    <span className="flex h-full items-center justify-center text-xs font-bold text-tinta/65">
                      Descanso
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-center text-xs text-tinta/70">Hora de Bolivia. Boli responde a toda hora.</p>
      </div>
    </section>
  );
}
