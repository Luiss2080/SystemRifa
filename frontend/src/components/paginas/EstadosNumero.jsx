import { useState } from 'react';
import { CircleDashed, Clock, Palette, Ticket, Trophy } from 'lucide-react';
import { Titulo } from '../ui/Titulo.jsx';

const ESTADOS = [
  { nombre: 'Disponible', icono: CircleDashed, acento: 'acento-verde', texto: 'Está libre. Tócalo en el tablero para sumarlo a tu selección.', luego: 'Al reservarlo pasa a tu nombre por 15 minutos.' },
  { nombre: 'Reservado', icono: Clock, acento: 'acento-ambar', texto: 'Alguien lo tiene apartado y está por pagar, o su pago espera verificación.', luego: 'Si la reserva vence sin pago, vuelve a quedar libre.' },
  { nombre: 'Vendido', icono: Ticket, acento: 'acento-petroleo', texto: 'El pago fue confirmado. Ya tiene dueño y nadie más puede comprarlo.', luego: 'Entra al sorteo con la misma oportunidad que los demás.' },
  { nombre: 'Ganador', icono: Trophy, acento: 'acento-ambar', texto: 'Salió en el sorteo y tiene un premio asignado.', luego: 'Se publica junto al alias de quien lo compró.' },
];

/** Ciclo de vida de un número. Cada boleto muestra su significado. */
export function EstadosNumero() {
  const [actual, setActual] = useState(0);
  const { nombre, icono: Icono, acento, texto, luego } = ESTADOS[actual];

  return (
    <section className="tono-petroleo seccion">
      <Titulo etiqueta="Estados" icon={Palette} titulo="Qué significa" resalte="cada número" />
      <div className="revelar mt-7 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <div className="grid grid-cols-2 gap-3">
          {ESTADOS.map((estado, i) => (
            <button
              key={estado.nombre}
              type="button"
              aria-pressed={i === actual}
              onClick={() => setActual(i)}
              className={`group flex flex-col items-center gap-2 rounded-3xl border-2 border-transparent bg-white p-4 font-extrabold shadow-md transition duration-300 hover:-translate-y-1 aria-pressed:border-(--acento) aria-pressed:shadow-xl ${estado.acento}`}
            >
              <span className="flex size-14 items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento) transition duration-300 group-hover:rotate-6 group-aria-pressed:scale-110">
                <estado.icono className="size-7" aria-hidden="true" />
              </span>
              {estado.nombre}
            </button>
          ))}
        </div>
        <div
          key={nombre}
          aria-live="polite"
          className={`relative isolate flex min-h-56 animate-abrir flex-col items-center justify-center overflow-hidden rounded-3xl bg-(--acento) p-6 text-(--sobre-acento) shadow-xl shadow-tinta/20 sm:p-8 ${acento}`}
        >
          <Icono
            className="absolute -right-8 -bottom-10 -z-10 size-56 -rotate-12 opacity-20"
            strokeWidth={1.2}
            aria-hidden="true"
          />
          <h3 className="font-titulo text-3xl font-extrabold uppercase">{nombre}</h3>
          <p className="mt-2 max-w-md text-lg">{texto}</p>
          <p className="mt-4 w-fit max-w-md rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-tinta">
            {luego}
          </p>
        </div>
      </div>
    </section>
  );
}
