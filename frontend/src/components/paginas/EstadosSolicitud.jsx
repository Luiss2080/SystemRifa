import { useState } from 'react';
import { CircleCheckBig, ClipboardList, CreditCard, ListChecks, SearchCheck, XCircle } from 'lucide-react';
import { Titulo } from '../ui/Titulo.jsx';

const ESTADOS = [
  { nombre: 'En revisión', icono: SearchCheck, acento: 'acento-ambar', quien: 'Administración', texto: 'Se revisan la causa, el precio, la cantidad de números y las fechas.', haces: 'Nada por ahora. Te llega un aviso cuando haya respuesta.' },
  { nombre: 'Esperando pago', icono: CreditCard, acento: 'acento-petroleo', quien: 'Tú', texto: 'La propuesta gustó y corresponde pagar la tarifa de publicación. Este paso se omite si la tarifa es cero.', haces: 'Paga la tarifa y comparte la referencia con administración.' },
  { nombre: 'Aprobada', icono: CircleCheckBig, acento: 'acento-verde', quien: 'Tú', texto: 'Tu rifa se publica en el catálogo y se habilita su panel de gestión.', haces: 'Carga los premios y empieza a difundirla.' },
  { nombre: 'Rechazada', icono: XCircle, acento: 'acento-ambar', quien: 'Tú', texto: 'La propuesta no cumple algún punto. Siempre incluye el motivo.', haces: 'Corrige lo señalado y envía una solicitud nueva.' },
];

/** Estados por los que pasa una solicitud y qué toca hacer en cada uno. */
export function EstadosSolicitud() {
  const [actual, setActual] = useState(0);
  const { nombre, icono: Icono, acento, quien, texto, haces } = ESTADOS[actual];

  return (
    <section className="tono-petroleo seccion">
      <Titulo etiqueta="Tu solicitud" icon={ListChecks} titulo="Siempre sabrás" resalte="en qué va" />
      <div className="revelar mt-7">
        <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {ESTADOS.map((estado, i) => (
            <li key={estado.nombre} className={`flex ${estado.acento}`}>
              <button
                type="button"
                aria-pressed={i === actual}
                onClick={() => setActual(i)}
                className="group flex w-full items-center gap-3 rounded-2xl border border-tinta/10 bg-white p-3.5 text-left text-sm font-extrabold shadow-md transition duration-300 hover:-translate-y-1 aria-pressed:bg-(--acento) aria-pressed:text-(--sobre-acento) aria-pressed:shadow-xl max-sm:flex-col max-sm:text-center"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) transition group-hover:-rotate-6 group-aria-pressed:bg-white group-aria-pressed:text-(--acento-texto)">
                  <estado.icono className="size-5" aria-hidden="true" />
                </span>
                {estado.nombre}
              </button>
            </li>
          ))}
        </ol>
        <article
          key={nombre}
          aria-live="polite"
          className={`mt-4 grid animate-abrir items-center gap-5 rounded-3xl border-b-4 border-(--acento) bg-white p-5 shadow-xl shadow-tinta/15 sm:p-7 md:grid-cols-[auto_1fr_1fr] ${acento}`}
        >
          <span className="flex size-24 items-center justify-center rounded-3xl bg-(--acento) text-(--sobre-acento) shadow-lg max-md:hidden">
            <Icono className="size-12" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-titulo text-2xl font-extrabold">{nombre}</h3>
            <p className="mt-1 text-tinta/75">{texto}</p>
          </div>
          <div className="rounded-2xl bg-(--acento)/15 p-4">
            <p className="flex items-center gap-2 text-xs font-extrabold tracking-wider text-(--acento-texto) uppercase">
              <ClipboardList className="size-4" aria-hidden="true" /> Le toca a: {quien}
            </p>
            <p className="mt-1 text-sm font-semibold">{haces}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
