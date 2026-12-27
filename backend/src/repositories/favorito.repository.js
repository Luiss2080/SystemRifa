import { prisma } from '../config/prisma.js';

export async function guardarFavorito(usuarioId, rifaId, db = prisma) {
  return db.favorito.upsert({
    where: { usuarioId_rifaId: { usuarioId, rifaId } },
    update: {},
    create: { usuarioId, rifaId }
  });
}

export async function quitarFavorito(usuarioId, rifaId, db = prisma) {
  return db.favorito.deleteMany({ where: { usuarioId, rifaId } });
}

/** Favoritas de una persona, de la más reciente a la más antigua, con sus números libres. */
export async function findFavoritos(usuarioId, db = prisma) {
  const items = await db.favorito.findMany({
    where: { usuarioId },
    orderBy: { creadoEn: 'desc' },
    include: {
      rifa: {
        include: {
          causa: { select: { causaId: true, nombre: true } },
          premios: {
            where: { activo: true },
            orderBy: { premioId: 'asc' },
            select: { premioId: true, nombre: true, valor: true }
          }
        }
      }
    }
  });
  const libres = await db.ticket.groupBy({
    by: ['rifaId'],
    where: { rifaId: { in: items.map((f) => f.rifaId) }, estado: 'DISPONIBLE' },
    _count: { _all: true }
  });
  return { items, libres: new Map(libres.map((g) => [g.rifaId, g._count._all])) };
}
