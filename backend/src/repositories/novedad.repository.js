import { prisma } from '../config/prisma.js';

/** Todo menos la foto, que puede pesar cientos de kilobytes. */
const RESUMEN = {
  novedadId: true,
  autorId: true,
  causaId: true,
  rifaId: true,
  tipo: true,
  titulo: true,
  contenido: true,
  montoUsado: true,
  publicada: true,
  creadoEn: true,
  autor: { select: { alias: true } },
  causa: { select: { causaId: true, nombre: true, descripcion: true } },
  rifa: { select: { rifaId: true, nombre: true, usuarioCreadorId: true } }
};

/** Añade `tieneImagen` sin leer las fotos. */
async function marcarImagenes(items, db) {
  const conFoto = await db.novedad.findMany({
    where: { novedadId: { in: items.map((n) => n.novedadId) }, imagen: { not: null } },
    select: { novedadId: true }
  });
  const ids = new Set(conFoto.map((n) => n.novedadId));
  return items.map((n) => ({ ...n, tieneImagen: ids.has(n.novedadId) }));
}

export async function findNovedades(
  { page, limit, causa, rifa, tipo, publicada, autorId },
  db = prisma
) {
  const where = {
    ...(causa ? { causaId: causa } : {}),
    ...(rifa ? { rifaId: rifa } : {}),
    ...(tipo ? { tipo } : {}),
    ...(publicada !== undefined ? { publicada } : {}),
    ...(autorId ? { autorId } : {})
  };
  const [items, total] = await Promise.all([
    db.novedad.findMany({
      where,
      select: RESUMEN,
      orderBy: [{ creadoEn: 'desc' }, { novedadId: 'desc' }],
      skip: (page - 1) * limit,
      take: limit
    }),
    db.novedad.count({ where })
  ]);
  return { items: await marcarImagenes(items, db), total };
}

export async function findNovedadById(novedadId, db = prisma) {
  const novedad = await db.novedad.findUnique({ where: { novedadId }, select: RESUMEN });
  return novedad && (await marcarImagenes([novedad], db))[0];
}

export async function findImagen(novedadId, db = prisma) {
  return db.novedad.findUnique({
    where: { novedadId },
    select: { imagen: true, publicada: true }
  });
}

export async function createNovedad(data, tx = prisma) {
  return tx.novedad.create({ data, select: { novedadId: true } });
}

export async function updateNovedad(novedadId, data, tx = prisma) {
  return tx.novedad.update({ where: { novedadId }, data, select: { novedadId: true } });
}

export async function deleteNovedad(novedadId, tx = prisma) {
  return tx.novedad.delete({ where: { novedadId }, select: { novedadId: true } });
}
