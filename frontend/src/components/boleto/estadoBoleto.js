import { CircleCheckBig, Clock3, SearchX, TicketCheck, TicketX, Trophy } from 'lucide-react';

export const ESTADOS_BOLETO = {
  gano: {
    texto: '¡Ganó!',
    detalle: 'Este número salió sorteado.',
    icono: Trophy,
    acento: 'acento-ambar',
    color: 'ambar',
  },
  pagado: {
    texto: 'Pagado',
    detalle: 'El pago está confirmado: el número entra al sorteo.',
    icono: TicketCheck,
    acento: 'acento-verde',
    color: 'verde',
  },
  participo: {
    texto: 'Participó',
    detalle: 'Estuvo en el sorteo y no salió premiado.',
    icono: CircleCheckBig,
    acento: 'acento-petroleo',
    color: 'petroleo',
  },
  reservado: {
    texto: 'Reservado',
    detalle: 'Alguien lo apartó. Todavía falta confirmar su pago.',
    icono: Clock3,
    acento: 'acento-ambar',
    color: 'ambar',
  },
  libre: {
    texto: 'Libre',
    detalle: 'Nadie lo tiene. Puede ser tuyo.',
    icono: CircleCheckBig,
    acento: 'acento-verde',
    color: 'verde',
  },
  sinVender: {
    texto: 'No participó',
    detalle: 'La rifa cerró sin que este número tuviera un pago confirmado.',
    icono: TicketX,
    acento: 'acento-petroleo',
    color: 'petroleo',
  },
  inexistente: {
    texto: 'No existe',
    detalle: 'La rifa no tiene un boleto con este número.',
    icono: SearchX,
    acento: 'acento-petroleo',
    color: 'petroleo',
  },
};

/** Estado público de un número: cruza el tablero de la rifa con su resultado, si ya se sorteó. */
export function estadoBoleto({ numero, tickets, premios, cerrada }) {
  const premio = premios.find((p) => p.numeroTicketGanador === numero);
  if (premio) return { id: 'gano', premio };
  const ticket = tickets.find((t) => t.numeroTicket === numero);
  if (!ticket) return { id: 'inexistente' };
  if (ticket.estado === 'VENDIDO') return { id: premios.length ? 'participo' : 'pagado' };
  if (cerrada) return { id: 'sinVender' };
  return { id: ticket.estado === 'RESERVADO' ? 'reservado' : 'libre' };
}
