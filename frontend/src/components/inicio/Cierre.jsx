import { Megaphone, Ticket } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { fotoCausa } from '../../datos/fotos.js';
import { Button } from '../ui/Button.jsx';

const CAMINOS = [
  {
    acento: 'acento-verde',
    tema: 'animales',
    icono: Ticket,
    titulo: 'Quiero participar',
    texto: 'Crea tu cuenta, elige tus números y sigue el sorteo desde tu panel.',
    accion: 'Crear mi cuenta gratis',
    to: '/registro',
  },
  {
    acento: 'acento-ambar',
    tema: 'alimento',
    icono: Megaphone,
    titulo: 'Tengo una causa',
    texto: 'Propón tu rifa, pasa la revisión y recauda con pagos verificados.',
    accion: 'Organizar una rifa',
    to: '/organizar',
  },
];

/** Dos caminos para terminar: participar u organizar. */
export function Cierre() {
  const { autenticado } = useAuth();
  return (
    <section className="tono-verde seccion">
      <div className="grid gap-4 lg:grid-cols-2">
        {CAMINOS.map(({ acento, tema, icono: Icono, titulo, texto, accion, to }) => (
          <article
            key={to}
            className={`revelar group relative isolate flex min-h-64 flex-col items-center justify-end overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-tinta/20 ${acento}`}
          >
            <img
              src={fotoCausa(tema)}
              alt=""
              loading="lazy"
              className="absolute inset-0 -z-20 size-full object-cover transition duration-700 group-hover:scale-110"
            />
            <span
              className="absolute inset-0 -z-10 bg-linear-to-t from-tinta via-tinta/70 to-tinta/10"
              aria-hidden="true"
            />
            <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento) transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
              <Icono className="size-6" aria-hidden="true" />
            </span>
            <h2 className="font-titulo text-2xl font-extrabold uppercase sm:text-3xl">{titulo}</h2>
            <p className="mt-1 max-w-md text-white/85">{texto}</p>
            <Button
              to={autenticado && to === '/registro' ? '/explorar' : to}
              className="mt-4"
            >
              {autenticado && to === '/registro' ? 'Elegir mis números' : accion}
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
