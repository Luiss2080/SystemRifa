import { ArrowRight, Gift } from 'lucide-react';
import { Button } from '../ui/Button.jsx';

const ANCHO = { 0: 'lg:hidden', 1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3' };

/** Completa la última fila de la vitrina para que no queden huecos. `ocupados` son las casillas usadas. */
export function InvitacionVitrina({ ocupados }) {
  const libres = (4 - (ocupados % 4)) % 4;
  return (
    <aside
      className={`noche brillo group flex min-h-48 flex-col items-center justify-center gap-3 rounded-3xl p-4 text-center shadow-lg shadow-tinta/15 ${ocupados % 2 ? '' : 'max-lg:col-span-2'} ${ANCHO[libres]}`}
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-ambar text-tinta transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
        <Gift className="size-7" aria-hidden="true" />
      </span>
      <strong className="font-titulo text-lg leading-tight font-extrabold text-balance">
        ¿Quieres sortear un premio por tu causa?
      </strong>
      <Button to="/organizar" size="sm">
        Organizar <ArrowRight />
      </Button>
    </aside>
  );
}
