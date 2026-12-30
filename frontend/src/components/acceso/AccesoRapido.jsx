import { useEffect, useRef } from 'react';
import { ShieldCheck, Ticket, Users } from 'lucide-react';

const {
  DEV,
  VITE_DEMO_ADMIN_EMAIL,
  VITE_DEMO_ADMIN_PASSWORD,
  VITE_DEMO_ORG_EMAIL,
  VITE_DEMO_ORG_PASSWORD,
  VITE_DEMO_PART1_EMAIL,
  VITE_DEMO_PART1_PASSWORD,
} = import.meta.env;

/** Cuentas de prueba, solo en desarrollo y si están en `.env.development.local`. */
const CUENTAS = [
  {
    nombre: 'Administración',
    icono: ShieldCheck,
    color: 'bg-petroleo text-white',
    correo: VITE_DEMO_ADMIN_EMAIL,
    clave: VITE_DEMO_ADMIN_PASSWORD,
  },
  {
    nombre: 'Organización',
    icono: Users,
    color: 'bg-ambar text-tinta',
    correo: VITE_DEMO_ORG_EMAIL,
    clave: VITE_DEMO_ORG_PASSWORD,
  },
  {
    nombre: 'Participante',
    icono: Ticket,
    color: 'bg-verde text-tinta',
    correo: VITE_DEMO_PART1_EMAIL,
    clave: VITE_DEMO_PART1_PASSWORD,
  },
].filter(({ correo, clave }) => DEV && correo && clave);

/** Una cuenta por rol: un clic escribe el correo y la contraseña en el formulario. */
export function AccesoRapido({ correo: actual, onElegir }) {
  const reloj = useRef(0);
  useEffect(() => () => clearInterval(reloj.current), []);
  if (!CUENTAS.length) return null;

  function rellenar({ correo, clave }) {
    clearInterval(reloj.current);
    const total = correo.length + clave.length;
    let letras = matchMedia('(prefers-reduced-motion: reduce)').matches ? total : 0;
    const escribir = () => {
      letras = Math.min(letras + 2, total);
      onElegir(correo.slice(0, letras), clave.slice(0, Math.max(0, letras - correo.length)));
      if (letras === total) clearInterval(reloj.current);
    };
    reloj.current = setInterval(escribir, 24);
    escribir();
  }

  return (
    <fieldset className="rounded-2xl bg-petroleo/10 p-2.5">
      <legend className="sr-only">Acceso rápido de prueba</legend>
      <p
        aria-hidden="true"
        className="mb-2 flex items-center gap-3 text-xs font-bold text-tinta/75 before:h-px before:flex-1 before:bg-tinta/20 after:h-px after:flex-1 after:bg-tinta/20"
      >
        Acceso rápido por rol
      </p>
      <div className="grid grid-cols-3 gap-2">
        {CUENTAS.map((cuenta) => {
          const { nombre, icono: Icono, color, correo } = cuenta;
          return (
            <button
              key={nombre}
              type="button"
              aria-pressed={actual === correo}
              onClick={() => rellenar(cuenta)}
              className="group flex flex-col items-center gap-1.5 rounded-xl border-2 border-transparent bg-white px-0.5 py-2.5 text-xs font-bold shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg aria-pressed:border-petroleo max-sm:tracking-tight"
            >
              <span
                className={`flex size-10 items-center justify-center rounded-xl transition duration-300 group-hover:-rotate-6 group-hover:scale-110 ${color}`}
              >
                <Icono className="size-5" aria-hidden="true" />
              </span>
              {nombre}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
