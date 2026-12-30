import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { tiempoRestante } from '../../utils/format.js';
import { BotonCalendario } from '../calendario/BotonCalendario.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const ACENTOS = ['acento-petroleo', 'acento-verde', 'acento-ambar'];
const parte = (fecha, opciones) =>
  new Date(fecha).toLocaleDateString('es-BO', { timeZone: 'America/La_Paz', ...opciones });

/** Línea de tiempo con los próximos cierres: en zigzag en pantallas grandes y vertical en el teléfono. */
export function Agenda({ rifas }) {
  return (
    <section className="tono-ambar seccion">
      <Titulo
        etiqueta="Próximos sorteos"
        icon={CalendarDays}
        titulo="Marca la fecha,"
        resalte="no te lo pierdas"
        texto="Cuando una rifa cierra, sus números pagados entran al sorteo."
      />
      <ol className="escalonado relative mt-7 grid gap-3 max-lg:pl-7 lg:auto-cols-fr lg:grid-flow-col lg:pb-8">
        <span
          aria-hidden="true"
          className="absolute inset-y-2 left-2.5 w-1 rounded-full bg-tinta/20 lg:inset-x-0 lg:inset-y-auto lg:top-[calc(50%-1rem)] lg:h-1 lg:w-full"
        />
        {rifas.map((rifa, i) => {
          const Dibujo = dibujoPremio(rifa.premios?.[0]?.nombre);
          return (
            <li
              key={rifa.rifaId}
              className={`relative lg:transition ${ACENTOS[i % 3]} ${i % 2 ? 'lg:translate-y-8' : ''}`}
            >
              <span
                aria-hidden="true"
                className="absolute top-8 -left-6.5 size-5 rounded-full border-4 border-white bg-(--acento) shadow-md lg:hidden"
              />
              <Link
                to={`/rifas/${rifa.rifaId}`}
                className="inclina foco group flex h-full items-center gap-4 overflow-hidden rounded-3xl bg-white p-3 shadow-lg shadow-tinta/10 lg:flex-col lg:items-stretch lg:gap-3"
              >
                <span className="flex shrink-0 flex-col items-center rounded-2xl bg-(--acento) px-4 py-2.5 text-(--sobre-acento)">
                  <span className="text-xs font-bold capitalize">
                    {parte(rifa.fechaFin, { weekday: 'long' })}
                  </span>
                  <strong className="font-titulo text-4xl leading-none font-extrabold">
                    {parte(rifa.fechaFin, { day: 'numeric' })}
                  </strong>
                  <span className="text-xs font-extrabold uppercase">
                    {parte(rifa.fechaFin, { month: 'short' })}
                  </span>
                </span>
                <span className="min-w-0 flex-1 lg:px-1 lg:pb-1">
                  <Dibujo
                    className="mx-auto mb-1.5 size-6 text-(--acento-texto) transition group-hover:scale-125 max-lg:hidden"
                    aria-hidden="true"
                  />
                  <strong className="line-clamp-2 text-sm leading-snug font-extrabold">
                    {rifa.premios?.[0]?.nombre ?? rifa.nombre}
                  </strong>
                  <span className="mt-1 block text-xs text-tinta/70">
                    Faltan {tiempoRestante(rifa.fechaFin)} · quedan {rifa.ticketsDisponibles}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button to="/calendario">
          Ver el calendario <ArrowRight />
        </Button>
        <BotonCalendario rifas={rifas} variant="claro">
          Agendar todas
        </BotonCalendario>
      </div>
    </section>
  );
}
