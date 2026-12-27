import { Ban, Clock, SearchCheck, TicketCheck } from 'lucide-react';
import { multiplicarMontoBs } from '../../utils/format.js';

/** En qué punto están los números de una persona, en orden de urgencia. */
export const SITUACIONES = {
  reservado: { texto: 'Falta tu pago', acento: 'acento-ambar', icono: Clock },
  verificando: { texto: 'Pago en verificación', acento: 'acento-petroleo', icono: SearchCheck },
  confirmado: { texto: 'Números confirmados', acento: 'acento-verde', icono: TicketCheck },
  anulado: { texto: 'Números anulados', acento: 'acento-petroleo', icono: Ban },
};

const ORDEN = Object.keys(SITUACIONES);

function situacionDe({ estado, pagoId }) {
  if (estado === 'VENDIDO') return 'confirmado';
  if (estado === 'RESERVADO') return pagoId ? 'verificando' : 'reservado';
  return 'anulado';
}

/** Junta los tickets por rifa y situación, con lo necesario para pagarlos. */
export function agruparTickets(tickets) {
  const grupos = new Map();
  for (const t of tickets) {
    const situacion = situacionDe(t);
    const id = `${t.rifaId}-${situacion}`;
    if (!grupos.has(id)) {
      grupos.set(id, {
        id,
        situacion,
        rifaId: t.rifaId,
        rifa: t.rifa,
        nombre: t.rifa.nombre,
        numeros: [],
        ticketIds: [],
        reservadoHasta: t.reservadoHasta,
      });
    }
    const grupo = grupos.get(id);
    grupo.numeros.push(t.numeroTicket);
    grupo.ticketIds.push(t.ticketId);
    if (t.reservadoHasta < grupo.reservadoHasta) grupo.reservadoHasta = t.reservadoHasta;
  }
  return [...grupos.values()]
    .map((g) => ({
      ...g,
      numeros: g.numeros.sort((a, b) => a - b),
      montoTotal: multiplicarMontoBs(g.rifa.precioTicket, g.numeros.length),
    }))
    .sort((a, b) => ORDEN.indexOf(a.situacion) - ORDEN.indexOf(b.situacion));
}
