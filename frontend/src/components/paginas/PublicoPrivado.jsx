import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, Phone, Ticket, Trophy, UserRound } from 'lucide-react';
import { Fichas } from '../ui/Fichas.jsx';
import { Titulo } from '../ui/Titulo.jsx';

/** Persona inventada para mostrar qué se ve en público: [icono, dato, valor, es público]. */
const DATOS = [
  [UserRound, 'Alias', '@LunaSolidaria', true],
  [Ticket, 'Número ganador', '17', true],
  [Trophy, 'Premio', 'Bicicleta', true],
  [Lock, 'Nombre completo', 'Luna Ejemplo', false],
  [Mail, 'Correo', 'luna@ejemplo.com', false],
  [Phone, 'Teléfono', '700 00000', false],
];

/** Compara lo que ve el público con lo que ve la propia persona. */
export function PublicoPrivado() {
  const [vista, setVista] = useState('publico');
  const todo = vista === 'cuenta';

  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="Privacidad" icon={EyeOff} titulo="Qué ven" resalte="los demás de ti" />
      <div className="revelar mt-6">
        <Fichas
          etiqueta="Quién mira"
          fichas={[
            { id: 'publico', texto: 'En la web pública', icon: Eye },
            { id: 'cuenta', texto: 'Solo en tu cuenta', icon: Lock },
          ]}
          activa={vista}
          onChange={setVista}
        />
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DATOS.map(([Icono, dato, valor, publico]) => {
            const visible = publico || todo;
            return (
              <li
                key={dato}
                className={`flex flex-col items-center gap-2.5 rounded-3xl p-5 shadow-md transition duration-500 hover:-translate-y-1 hover:shadow-xl ${visible ? 'bg-white' : 'bg-tinta text-white'}`}
              >
                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-xl transition duration-500 ${visible ? 'bg-ambar text-tinta' : 'rotate-[360deg] bg-white/15'}`}
                >
                  {visible ? <Icono className="size-6" /> : <Lock className="size-6" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold opacity-75">{dato}</span>
                  <strong
                    key={String(visible)}
                    className="block animate-aparecer truncate text-lg font-extrabold"
                  >
                    {visible ? valor : 'Nunca se muestra'}
                  </strong>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-center text-xs font-semibold text-tinta/70">
          Persona de ejemplo. También se publican las iniciales de quien gana.
        </p>
      </div>
    </section>
  );
}
