import { useState } from 'react';
import { CalendarRange, Check, ClipboardCheck, Gift, HeartHandshake, Tag, Text, UserRoundCheck } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { Boli } from '../asistente/Boli.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const REQUISITOS = [
  [HeartHandshake, 'Una causa clara', 'A quién ayuda la rifa y para qué se usará el dinero.'],
  [Text, 'Nombre y descripción', 'Lo primero que leerá quien quiera participar.'],
  [Tag, 'Precio y cantidad', 'Cuánto cuesta cada número y cuántos vas a ofrecer.'],
  [CalendarRange, 'Fechas de inicio y cierre', 'El sorteo se habilita al llegar la fecha de cierre.'],
  [Gift, 'Premios definidos', 'Al menos uno. Los cargas cuando se apruebe la rifa.'],
  [UserRoundCheck, 'Tu cuenta', 'Con ella envías la solicitud y sigues su estado.'],
];

/** Lista para marcar lo que ya se tiene antes de enviar la solicitud. */
export function ListaPrevia() {
  const { autenticado } = useAuth();
  const [marcados, setMarcados] = useState([]);
  const listo = marcados.length === REQUISITOS.length;
  const avance = (marcados.length / REQUISITOS.length) * 100;

  const alternar = (nombre) =>
    setMarcados((m) => (m.includes(nombre) ? m.filter((x) => x !== nombre) : [...m, nombre]));

  return (
    <section className="tono-verde seccion">
      <Titulo etiqueta="Antes de empezar" icon={ClipboardCheck} titulo="Marca lo que" resalte="ya tienes" />
      <div className="revelar mt-7 grid gap-4 lg:grid-cols-[1.8fr_1fr]">
        <ul className="grid gap-3 sm:grid-cols-2">
          {REQUISITOS.map(([Icono, nombre, texto]) => {
            const hecho = marcados.includes(nombre);
            return (
              <li key={nombre} className="flex">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={hecho}
                  onClick={() => alternar(nombre)}
                  className="group flex w-full flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-transparent bg-white p-4 text-center shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-xl aria-checked:border-verde"
                >
                  <span className="relative flex size-12 shrink-0 items-center justify-center rounded-xl bg-petroleo text-white transition duration-300 group-hover:-rotate-6 group-aria-checked:bg-verde group-aria-checked:text-tinta">
                    <Icono className="size-6" aria-hidden="true" />
                    {hecho && (
                      <span className="absolute -top-2 -right-2 flex size-6 animate-brotar items-center justify-center rounded-full bg-ambar text-tinta shadow-lg">
                        <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span>
                    <strong className="block font-extrabold">{nombre}</strong>
                    <span className="block text-sm text-tinta/75">{texto}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="noche relative isolate flex flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl p-6 text-center shadow-xl shadow-tinta/20">
          <Boli className="size-28 animate-flotar drop-shadow-2xl" saluda={listo} />
          <p aria-live="polite">
            <strong className="block font-titulo text-4xl font-extrabold text-ambar tabular-nums">
              {marcados.length} de {REQUISITOS.length}
            </strong>
            <span className="text-sm text-white/85">
              {listo ? '¡Todo listo! Ya puedes enviar tu solicitud.' : 'Reúne lo que falta y vuelve cuando quieras.'}
            </span>
          </p>
          <span className="h-3 w-full overflow-hidden rounded-full bg-white/15" aria-hidden="true">
            <span
              className="block h-full rounded-full bg-ambar transition-[width] duration-500"
              style={{ width: `${avance}%` }}
            />
          </span>
          <Button to={autenticado ? '/solicitudes/nueva' : '/registro'} className="w-full">
            {autenticado ? 'Enviar mi solicitud' : 'Crear mi cuenta'}
          </Button>
        </div>
      </div>
    </section>
  );
}
