import { AppError } from '../utils/AppError.js';
import { formatDecimal } from '../utils/money.js';
import { esAdmin } from '../middlewares/authorize.js';
import * as repo from '../repositories/gestion.repository.js';

const DIA_MS = 86_400_000;
/** Bolivia no usa horario de verano: siempre UTC-4. */
const DESFASE_BOLIVIA_MS = 4 * 60 * 60 * 1000;

const diaBolivia = (fecha) =>
  new Date(fecha.getTime() - DESFASE_BOLIVIA_MS).toISOString().slice(0, 10);

/** Administración ve todas las rifas; los demás, solo las que crearon. */
const alcanceDe = (usuario) => (esAdmin(usuario) ? {} : { usuarioCreadorId: usuario.usuarioId });

const nombreCompleto = ({ nombres, apellidos }) => `${nombres} ${apellidos}`.trim();

export async function listarRifas(usuario) {
  if (!esAdmin(usuario)) {
    throw new AppError(403, 'FORBIDDEN', 'Solo administración puede ver todas las rifas.');
  }
  const { rifas, tickets, pagos } = await repo.findRifasConAvance({});

  const conteos = new Map();
  for (const { rifaId, estado, _count } of tickets) {
    conteos.set(rifaId, { ...conteos.get(rifaId), [estado]: _count._all });
  }
  const montos = new Map();
  for (const { rifaId, estado, _sum } of pagos) {
    montos.set(rifaId, { ...montos.get(rifaId), [estado]: _sum.monto });
  }

  return {
    items: rifas.map((r) => ({
      rifaId: r.rifaId,
      nombre: r.nombre,
      estado: r.estado,
      precioTicket: formatDecimal(r.precioTicket),
      cantidadTickets: r.cantidadTickets,
      fechaInicio: r.fechaInicio,
      fechaFin: r.fechaFin,
      causa: r.causa,
      organizador: {
        usuarioId: r.creador.usuarioId,
        alias: r.creador.alias,
        nombre: nombreCompleto(r.creador)
      },
      premios: r.premios.map((p) => ({
        premioId: p.premioId,
        nombre: p.nombre,
        valor: formatDecimal(p.valor)
      })),
      entregasPendientes: r.premios.filter((p) => p.ticketGanadorId && !p.reclamado).length,
      sorteo: r.sorteo,
      conteos: { DISPONIBLE: 0, RESERVADO: 0, VENDIDO: 0, ANULADO: 0, ...conteos.get(r.rifaId) },
      recaudado: formatDecimal(montos.get(r.rifaId)?.CONFIRMADO ?? 0),
      porVerificar: formatDecimal(montos.get(r.rifaId)?.PENDIENTE ?? 0)
    }))
  };
}

export async function listarEntregas(usuario) {
  const premios = await repo.findPremiosSorteados(alcanceDe(usuario));
  const items = premios
    .map(({ rifa, ticketGanador, valor, ...premio }) => ({
      ...premio,
      valor: formatDecimal(valor),
      numeroTicketGanador: ticketGanador.numeroTicket,
      fechaSorteo: rifa.sorteo?.fecha ?? null,
      rifa: { rifaId: rifa.rifaId, nombre: rifa.nombre },
      causa: rifa.causa?.nombre ?? null,
      organizador: rifa.creador,
      ganador: ticketGanador.usuario && {
        alias: ticketGanador.usuario.alias,
        nombre: nombreCompleto(ticketGanador.usuario),
        telefono: ticketGanador.usuario.telefono,
        email: ticketGanador.usuario.email
      }
    }))
    .sort((a, b) => new Date(b.fechaSorteo) - new Date(a.fechaSorteo));
  return { items, pendientes: items.filter((p) => !p.reclamado).length };
}

export async function obtenerCalendario(usuario, rango) {
  const alcance = alcanceDe(usuario);
  const [rifas, reservas] = await Promise.all([
    repo.findFechasRifas(alcance, rango),
    repo.findVencimientosReserva(alcance, rango)
  ]);
  const dentro = (fecha) => fecha && fecha >= rango.desde && fecha < rango.hasta;

  const items = [];
  for (const rifa of rifas) {
    const base = {
      rifaId: rifa.rifaId,
      nombre: rifa.nombre,
      causa: rifa.causa?.nombre ?? null,
      estado: rifa.estado
    };
    if (dentro(rifa.fechaInicio)) items.push({ ...base, tipo: 'INICIO', fecha: rifa.fechaInicio });
    if (rifa.estado !== 'FINALIZADA' && dentro(rifa.fechaFin)) {
      items.push({ ...base, tipo: 'CIERRE', fecha: rifa.fechaFin });
    }
    if (dentro(rifa.sorteo?.fecha)) {
      items.push({ ...base, tipo: 'SORTEO', fecha: rifa.sorteo.fecha });
    }
  }

  if (reservas.length > 0) {
    const nombres = new Map(
      (await repo.findNombresRifas([...new Set(reservas.map((r) => r.rifaId))])).map((r) => [
        r.rifaId,
        r.nombre
      ])
    );
    for (const { rifaId, reservadoHasta, _count } of reservas) {
      items.push({
        rifaId,
        nombre: nombres.get(rifaId),
        tipo: 'RESERVA',
        fecha: reservadoHasta,
        cantidad: _count._all
      });
    }
  }

  return { items: items.sort((a, b) => a.fecha - b.fecha) };
}

/**
 * Personas con números en las rifas visibles. Quien organiza ve el alias; el nombre y el
 * teléfono solo aparecen si esa persona ganó y todavía hay que entregarle un premio.
 */
export async function listarParticipantes(usuario, { rifaId }) {
  const alcance = alcanceDe(usuario);
  const [tickets, aportes] = await Promise.all([
    repo.findTicketsConPersona(alcance, rifaId),
    repo.sumAportePorPersona(alcance, rifaId)
  ]);
  const aportePor = new Map(aportes.map((a) => [a.usuarioId, a]));
  const admin = esAdmin(usuario);
  const personas = new Map();

  for (const ticket of tickets) {
    const { usuarioId, alias } = ticket.usuario;
    if (!personas.has(usuarioId)) {
      personas.set(usuarioId, {
        usuarioId,
        alias,
        contacto: null,
        rifas: new Map(),
        vendidos: 0,
        reservados: 0,
        venceReserva: null,
        premios: []
      });
    }
    const persona = personas.get(usuarioId);
    const porEntregar = ticket.premio?.activo && !ticket.premio.reclamado;
    if (admin || porEntregar) {
      const { telefono, email } = ticket.usuario;
      persona.contacto = {
        nombre: nombreCompleto(ticket.usuario),
        telefono,
        ...(admin ? { email } : {})
      };
    }
    if (ticket.premio?.activo) {
      persona.premios.push({ nombre: ticket.premio.nombre, entregado: ticket.premio.reclamado });
    }
    if (!persona.rifas.has(ticket.rifa.rifaId)) {
      persona.rifas.set(ticket.rifa.rifaId, { ...ticket.rifa, vendidos: [], reservados: [] });
    }
    const enRifa = persona.rifas.get(ticket.rifa.rifaId);
    if (ticket.estado === 'VENDIDO') {
      enRifa.vendidos.push(ticket.numeroTicket);
      persona.vendidos += 1;
    } else {
      enRifa.reservados.push(ticket.numeroTicket);
      persona.reservados += 1;
      const vence = ticket.pagoId ? null : ticket.reservadoHasta;
      if (vence && (!persona.venceReserva || vence < persona.venceReserva)) {
        persona.venceReserva = vence;
      }
    }
  }

  return {
    items: [...personas.values()]
      .map(({ rifas, ...persona }) => ({
        ...persona,
        rifas: [...rifas.values()],
        aporte: formatDecimal(aportePor.get(persona.usuarioId)?._sum.monto ?? 0),
        ultimoPago: aportePor.get(persona.usuarioId)?._max.fecha ?? null
      }))
      .sort((a, b) => Number(b.aporte) - Number(a.aporte))
  };
}

/** Pagos confirmados por día (hora de Bolivia), con los días sin ventas en cero. */
export async function obtenerVentasPorDia(usuario, { dias, rifaId }) {
  const hoy = diaBolivia(new Date());
  const desde = new Date(Date.parse(`${hoy}T04:00:00Z`) - (dias - 1) * DIA_MS);
  const pagos = await repo.findPagosConfirmadosDesde(alcanceDe(usuario), desde, rifaId);

  const porDia = new Map(
    Array.from({ length: dias }, (_, i) => [
      diaBolivia(new Date(desde.getTime() + i * DIA_MS)),
      { centavos: 0, numeros: 0, pagos: 0 }
    ])
  );
  for (const { fecha, monto, _count } of pagos) {
    const dia = porDia.get(diaBolivia(fecha));
    if (!dia) continue;
    dia.centavos += Math.round(Number(monto) * 100);
    dia.numeros += _count.tickets;
    dia.pagos += 1;
  }

  return {
    items: [...porDia].map(([fecha, { centavos, numeros, pagos: cantidad }]) => ({
      fecha,
      monto: (centavos / 100).toFixed(2),
      numeros,
      pagos: cantidad
    }))
  };
}
