import { prisma } from '../config/prisma.js';

const CON_AUTOR_Y_CAUSA = {
  usuario: { select: { alias: true } },
  causa: { select: { causaId: true, nombre: true } }
};

export async function createApoyo(data, db = prisma) {
  return db.mensajeApoyo.create({ data, include: CON_AUTOR_Y_CAUSA });
}

export async function countPendientesDeUsuario(usuarioId, db = prisma) {
  return db.mensajeApoyo.count({ where: { usuarioId, estado: 'PENDIENTE' } });
}

export async function findApoyos({ where = {}, skip = 0, take }, db = prisma) {
  return db.mensajeApoyo.findMany({
    where,
    skip,
    take,
    orderBy: { mensajeId: 'desc' },
    include: CON_AUTOR_Y_CAUSA
  });
}

export async function countApoyos(where = {}, db = prisma) {
  return db.mensajeApoyo.count({ where });
}

export async function findApoyoById(mensajeId, db = prisma) {
  return db.mensajeApoyo.findUnique({ where: { mensajeId } });
}

export async function updateEstadoApoyo(mensajeId, estado, db = prisma) {
  return db.mensajeApoyo.update({
    where: { mensajeId },
    data: { estado },
    include: CON_AUTOR_Y_CAUSA
  });
}
