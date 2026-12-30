import { prisma } from '../config/prisma.js';

/** `alcance` es `{}` para administración o `{ usuarioCreadorId }` para quien organiza. */

export async function findRifasConAvance(alcance, db = prisma) {
  const [rifas, tickets, pagos] = await Promise.all([
    db.rifa.findMany({
      where: alcance,
      orderBy: { rifaId: 'desc' },
      include: {
        causa: { select: { causaId: true, nombre: true } },
        creador: { select: { usuarioId: true, alias: true, nombres: true, apellidos: true } },
        premios: {
          where: { activo: true },
          orderBy: { premioId: 'asc' },
          select: { premioId: true, nombre: true, valor: true, reclamado: true, ticketGanadorId: true }
        },
        sorteo: { select: { fecha: true } }
      }
    }),
    db.ticket.groupBy({
      by: ['rifaId', 'estado'],
      where: { rifa: alcance },
      _count: { _all: true }
    }),
    db.pago.groupBy({
      by: ['rifaId', 'estado'],
      where: { rifa: alcance, estado: { in: ['CONFIRMADO', 'PENDIENTE'] } },
      _sum: { monto: true }
    })
  ]);
  return { rifas, tickets, pagos };
}

export async function findPremiosSorteados(alcance, db = prisma) {
  return db.premio.findMany({
    where: { activo: true, ticketGanadorId: { not: null }, rifa: alcance },
    orderBy: { premioId: 'asc' },
    select: {
      premioId: true,
      nombre: true,
      valor: true,
      reclamado: true,
      datosEntrega: true,
      rifa: {
        select: {
          rifaId: true,
          nombre: true,
          causa: { select: { nombre: true } },
          creador: { select: { usuarioId: true, alias: true } },
          sorteo: { select: { fecha: true } }
        }
      },
      ticketGanador: {
        select: {
          numeroTicket: true,
          usuario: {
            select: {
              usuarioId: true,
              alias: true,
              nombres: true,
              apellidos: true,
              telefono: true,
              email: true
            }
          }
        }
      }
    }
  });
}

export async function findFechasRifas(alcance, { desde, hasta }, db = prisma) {
  const rango = { gte: desde, lt: hasta };
  return db.rifa.findMany({
    where: {
      ...alcance,
      OR: [{ fechaInicio: rango }, { fechaFin: rango }, { sorteo: { fecha: rango } }]
    },
    select: {
      rifaId: true,
      nombre: true,
      estado: true,
      fechaInicio: true,
      fechaFin: true,
      causa: { select: { nombre: true } },
      sorteo: { select: { fecha: true } }
    }
  });
}

/** Reservas sin pago, agrupadas por rifa y hora de vencimiento. */
export async function findVencimientosReserva(alcance, { desde, hasta }, db = prisma) {
  return db.ticket.groupBy({
    by: ['rifaId', 'reservadoHasta'],
    where: {
      estado: 'RESERVADO',
      pagoId: null,
      reservadoHasta: { gte: desde, lt: hasta },
      rifa: alcance
    },
    _count: { _all: true }
  });
}

export async function findNombresRifas(rifaIds, db = prisma) {
  return db.rifa.findMany({
    where: { rifaId: { in: rifaIds } },
    select: { rifaId: true, nombre: true }
  });
}

export async function findTicketsConPersona(alcance, rifaId, db = prisma) {
  return db.ticket.findMany({
    where: {
      usuarioId: { not: null },
      estado: { in: ['VENDIDO', 'RESERVADO'] },
      rifa: alcance,
      ...(rifaId ? { rifaId } : {})
    },
    orderBy: [{ rifaId: 'desc' }, { numeroTicket: 'asc' }],
    select: {
      numeroTicket: true,
      estado: true,
      pagoId: true,
      reservadoHasta: true,
      rifa: { select: { rifaId: true, nombre: true, estado: true } },
      premio: { select: { nombre: true, reclamado: true, activo: true } },
      usuario: {
        select: {
          usuarioId: true,
          alias: true,
          nombres: true,
          apellidos: true,
          telefono: true,
          email: true
        }
      }
    }
  });
}

export async function sumAportePorPersona(alcance, rifaId, db = prisma) {
  return db.pago.groupBy({
    by: ['usuarioId'],
    where: { estado: 'CONFIRMADO', rifa: alcance, ...(rifaId ? { rifaId } : {}) },
    _sum: { monto: true },
    _max: { fecha: true }
  });
}

export async function findPagosConfirmadosDesde(alcance, desde, rifaId, db = prisma) {
  return db.pago.findMany({
    where: {
      estado: 'CONFIRMADO',
      fecha: { gte: desde },
      rifa: alcance,
      ...(rifaId ? { rifaId } : {})
    },
    select: { fecha: true, monto: true, _count: { select: { tickets: true } } }
  });
}
