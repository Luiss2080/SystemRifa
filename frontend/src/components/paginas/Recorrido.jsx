import { useState } from 'react';
import {
  BellRing,
  ClipboardList,
  CreditCard,
  Gift,
  Grid3x3,
  Megaphone,
  PackageCheck,
  Rocket,
  Route,
  SearchCheck,
  Ticket,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { Fichas } from '../ui/Fichas.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const RECORRIDOS = {
  participar: {
    acento: 'acento-verde',
    pasos: [
      [UserPlus, 'Crea tu cuenta', 'Nombre, correo, alias y contraseña. En público solo se ve tu alias.'],
      [Grid3x3, 'Elige tus números', 'Tócalos en el tablero de la rifa, hasta diez por reserva, o pide unos al azar.'],
      [CreditCard, 'Paga en 15 minutos', 'Por QR o transferencia, y anota la referencia del comprobante.'],
      [SearchCheck, 'Espera la verificación', 'Administración confirma el pago y tus números quedan a tu nombre.'],
      [Trophy, 'Sigue el sorteo', 'Te avisamos en tu cuenta cuando se publica el resultado.'],
      [PackageCheck, 'Recibe tu premio', 'Si ganas, quien organiza coordina contigo la entrega.'],
    ],
  },
  organizar: {
    acento: 'acento-petroleo',
    pasos: [
      [ClipboardList, 'Envía tu solicitud', 'Causa, precio, cantidad de números y fechas de la rifa.'],
      [SearchCheck, 'Pasa la revisión', 'Administración aprueba la propuesta o te explica qué falta.'],
      [Gift, 'Carga los premios', 'Nombre, descripción y valor de cada premio de tu campaña.'],
      [Megaphone, 'Difunde tu rifa', 'Comparte su página y mira en tu panel cuántos números se venden.'],
      [Rocket, 'Realiza el sorteo', 'Al llegar la fecha o venderse todo, el sistema elige al azar.'],
      [BellRing, 'Entrega y confirma', 'Coordina con quien ganó y marca el premio como entregado.'],
    ],
  },
};

/** El proceso completo, visto por quien participa o por quien organiza. */
export function Recorrido() {
  const [rol, setRol] = useState('participar');
  const { acento, pasos } = RECORRIDOS[rol];

  return (
    <section className={`${rol === 'participar' ? 'tono-verde' : 'tono-petroleo'} seccion transition-colors`}>
      <Titulo etiqueta="Paso a paso" icon={Route} titulo="Todo el camino," resalte="de principio a fin" />
      <div className={`mt-6 ${acento}`}>
        <Fichas
          etiqueta="Tu papel"
          fichas={[
            { id: 'participar', texto: 'Quiero participar', icon: Ticket },
            { id: 'organizar', texto: 'Quiero organizar', icon: Megaphone },
          ]}
          activa={rol}
          onChange={setRol}
        />
        <ol key={rol} className="escalonado mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pasos.map(([Icono, titulo, texto], i) => (
            <li
              key={titulo}
              className="group relative flex flex-col items-center overflow-hidden rounded-3xl border border-b-4 border-tinta/10 border-b-(--acento) bg-white p-5 shadow-lg shadow-tinta/10 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
            >
              <span
                className="absolute -top-3 right-3 font-titulo text-8xl font-extrabold text-(--acento)/15 transition duration-300 group-hover:text-(--acento)/30"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="flex size-13 items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento) shadow-lg transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <Icono className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-titulo text-lg font-extrabold">{titulo}</h3>
              <p className="mt-1 text-sm text-tinta/75">{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
