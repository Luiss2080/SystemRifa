import { prisma } from '../config/prisma.js';

export async function findAllCausas(db = prisma) {
  return db.causaSolidaria.findMany({
    orderBy: { causaId: 'asc' },
    include: {
      _count: {
        select: { rifas: true, solicitudes: true }
      }
    }
  });
}

/** Suma de los pagos confirmados de las rifas de cada causa. */
export async function sumRecaudadoPorCausa(db = prisma) {
  const [rifas, pagos] = await Promise.all([
    db.rifa.findMany({ where: { causaId: { not: null } }, select: { rifaId: true, causaId: true } }),
    db.pago.groupBy({ by: ['rifaId'], where: { estado: 'CONFIRMADO' }, _sum: { monto: true } })
  ]);
  const causaDeRifa = new Map(rifas.map((r) => [r.rifaId, r.causaId]));
  const totales = new Map();
  for (const { rifaId, _sum } of pagos) {
    const causaId = causaDeRifa.get(rifaId);
    if (causaId) totales.set(causaId, (totales.get(causaId) ?? 0) + Number(_sum.monto ?? 0));
  }
  return totales;
}

export async function findCausaById(causaId, db = prisma) {
  return db.causaSolidaria.findUnique({
    where: { causaId },
    include: {
      _count: {
        select: { rifas: true, solicitudes: true }
      }
    }
  });
}

export async function createCausa(data, tx = prisma) {
  return tx.causaSolidaria.create({ data });
}

export async function updateCausa(causaId, data, tx = prisma) {
  return tx.causaSolidaria.update({
    where: { causaId },
    data
  });
}

export async function deleteCausa(causaId, tx = prisma) {
  return tx.causaSolidaria.delete({
    where: { causaId }
  });
}

