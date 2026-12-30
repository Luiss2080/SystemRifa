import { prisma } from '../config/prisma.js';

export async function findAjustes(claves, db = prisma) {
  return db.ajuste.findMany({ where: { clave: { in: claves } } });
}

export async function upsertAjuste(clave, valor, tx = prisma) {
  return tx.ajuste.upsert({ where: { clave }, update: { valor }, create: { clave, valor } });
}

export async function deleteAjuste(clave, tx = prisma) {
  return tx.ajuste.deleteMany({ where: { clave } });
}
