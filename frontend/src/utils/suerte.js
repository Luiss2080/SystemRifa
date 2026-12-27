import { azar } from './azar.js';

const LIBRE = 'DISPONIBLE';

/** Número entre 1 y `total` que sale de una fecha de cumpleaños. Siempre da el mismo. */
export function numeroDeFecha(fecha, total) {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return ((dia * 31 + mes * 7 + anio) % total) + 1;
}

/** Baraja una copia de la lista con azar sin sesgo. */
function barajar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = azar(i + 1);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * Busca una rifa donde el número pedido esté libre. Si ya tiene dueño en todas, da el libre más
 * cercano de la primera. `leerTickets(rifaId)` devuelve los tickets reales de cada rifa.
 */
export async function buscarNumero(rifas, elegir, leerTickets) {
  let respaldo = null;
  for (const rifa of barajar(rifas.filter((r) => r.ticketsDisponibles > 0))) {
    const tickets = await leerTickets(rifa.rifaId);
    const libres = tickets.filter((t) => t.estado === LIBRE).map((t) => t.numeroTicket);
    const pedido = elegir(tickets.length, libres);
    if (libres.includes(pedido)) return { rifa, numero: pedido, pedido };
    if (libres.length && !respaldo) {
      const cercano = libres.reduce((a, b) => (Math.abs(b - pedido) < Math.abs(a - pedido) ? b : a));
      respaldo = { rifa, numero: cercano, pedido };
    }
  }
  return respaldo;
}
