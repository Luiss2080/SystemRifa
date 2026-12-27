import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, Gauge, PartyPopper, Ticket } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { marcarVisto, yaVisto } from '../../utils/unaVez.js';
import { Boli } from '../asistente/Boli.jsx';
import { Button } from '../ui/Button.jsx';
import { Confeti } from '../ui/Confeti.jsx';
import { Modal } from '../ui/Modal.jsx';

const CLAVE = 'rifas_bienvenida';
const DEMORA_MS = 2500;

const CAMINOS = [
  { texto: 'Quiero participar', detalle: 'Ver las rifas abiertas', to: '/explorar', icono: Ticket, acento: 'acento-verde' },
  { texto: 'Es mi primera vez', detalle: 'Practicar sin pagar', to: '/como-funciona', icono: Gauge, acento: 'acento-ambar' },
  { texto: 'Solo estoy mirando', detalle: 'Ver las próximas fechas', to: '/calendario', icono: CalendarDays, acento: 'acento-petroleo' },
];

/** Saludo de la primera visita. Sale una sola vez por navegador y no para quien ya tiene sesión. */
export function Bienvenida() {
  const { autenticado, cargando } = useAuth();
  const [abierta, setAbierta] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (cargando || autenticado || yaVisto(CLAVE)) return undefined;
    const id = setTimeout(() => {
      setAbierta(true);
      marcarVisto(CLAVE);
    }, DEMORA_MS);
    return () => clearTimeout(id);
  }, [autenticado, cargando]);

  const cerrar = () => setAbierta(false);

  return (
    <Modal
      open={abierta}
      onClose={cerrar}
      title="¡Qué bueno verte por aquí!"
      badge="Bienvenida"
      icon={PartyPopper}
      tone="amber"
      maxWidth="max-w-xl"
      footer={
        <Button size="sm" variant="secondary" onClick={cerrar}>
          Seguir en la portada
        </Button>
      }
    >
      <Confeti />
      <div className="flex items-center gap-4">
        <Boli className="size-24 shrink-0 animate-flotar" saluda />
        <p className="text-sm sm:text-base">
          Soy <strong>Boli</strong>. Aquí eliges un número, juegas por un premio y apoyas una causa. ¿Por
          dónde empezamos?
        </p>
      </div>
      <div className="escalonado mt-4 space-y-2.5">
        {CAMINOS.map(({ texto, detalle, to, icono: Icono, acento }) => (
          <button
            key={to}
            type="button"
            onClick={() => {
              cerrar();
              navigate(to);
            }}
            className={`group flex w-full items-center gap-3 rounded-2xl bg-(--acento) p-3 text-left text-(--sobre-acento) shadow-md transition duration-300 hover:translate-x-1 hover:shadow-xl ${acento}`}
          >
            <span className="flex size-11 items-center justify-center rounded-xl bg-white text-(--acento-texto)">
              <Icono className="size-5" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <strong className="block font-extrabold">{texto}</strong>
              <span className="text-sm">{detalle}</span>
            </span>
            <ArrowRight className="size-5 transition group-hover:translate-x-1" aria-hidden="true" />
          </button>
        ))}
      </div>
    </Modal>
  );
}
