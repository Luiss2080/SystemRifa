import { prisma } from '../config/prisma.js';

const PERSONA = { select: { usuarioId: true, alias: true, nombres: true, apellidos: true } };

export async function createConsulta(data, db = prisma) {
  return db.consulta.create({ data });
}

export async function findConsultaById(consultaId, db = prisma) {
  return db.consulta.findUnique({ where: { consultaId } });
}

export async function findConsultasPaginated(
  { page, limit, estado, motivo, search, orden },
  db = prisma
) {
  const where = {
    ...(estado ? { estado } : {}),
    ...(motivo ? { motivo } : {}),
    ...(search
      ? { OR: ['nombre', 'contacto', 'mensaje'].map((campo) => ({ [campo]: { contains: search } })) }
      : {})
  };
  const [items, total] = await Promise.all([
    db.consulta.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { consultaId: orden === 'antiguas' ? 'asc' : 'desc' },
      include: { usuario: PERSONA, responsable: PERSONA }
    }),
    db.consulta.count({ where })
  ]);
  return { items, total };
}

export async function findConsultasDeUsuario({ usuarioId, page, limit }, db = prisma) {
  const where = { usuarioId };
  const [items, total] = await Promise.all([
    db.consulta.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { consultaId: 'desc' }
    }),
    db.consulta.count({ where })
  ]);
  return { items, total };
}

export async function countConsultasPorEstado(db = prisma) {
  const grupos = await db.consulta.groupBy({ by: ['estado'], _count: { _all: true } });
  return Object.fromEntries(grupos.map(({ estado, _count }) => [estado, _count._all]));
}

export async function updateConsulta(consultaId, data, tx = prisma) {
  return tx.consulta.update({
    where: { consultaId },
    data,
    include: { usuario: PERSONA, responsable: PERSONA }
  });
}
