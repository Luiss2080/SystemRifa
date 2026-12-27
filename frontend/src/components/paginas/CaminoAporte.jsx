import { BadgeCheck, HeartHandshake, QrCode, Route, Ticket } from 'lucide-react';
import { Titulo } from '../ui/Titulo.jsx';

const PARADAS = [
  [Ticket, 'Eliges', 'Tomas números en una rifa ligada a la causa.', 'acento-verde'],
  [QrCode, 'Pagas', 'Registras tu comprobante de QR o transferencia.', 'acento-ambar'],
  [BadgeCheck, 'Se verifica', 'Administración confirma el pago, uno por uno.', 'acento-petroleo'],
  [HeartHandshake, 'Suma', 'El monto aparece en lo recaudado de la causa.', 'acento-verde'],
];

/** Recorrido del dinero, desde la compra hasta la causa. */
export function CaminoAporte() {
  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="El camino de tu aporte" icon={Route} titulo="De tu bolsillo" resalte="a la causa" />
      <ol className="relative mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <span
          className="absolute inset-x-[12%] top-10 origin-left animate-avance border-t-4 border-dotted border-ambar [animation-duration:1.6s] max-lg:hidden"
          aria-hidden="true"
        />
        {PARADAS.map(([Icono, titulo, texto, acento], i) => (
          <li
            key={titulo}
            style={{ '--i': i * 2 }}
            className={`revelar group relative rounded-3xl border border-b-4 border-tinta/10 border-b-(--acento) bg-white p-5 text-center shadow-lg shadow-tinta/10 transition duration-300 hover:-translate-y-1.5 ${acento}`}
          >
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento) shadow-lg transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
              <Icono className="size-7" aria-hidden="true" />
            </span>
            <h3 className="mt-3 font-titulo text-lg font-extrabold">
              {i + 1}. {titulo}
            </h3>
            <p className="mt-1 text-sm text-tinta/75">{texto}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
