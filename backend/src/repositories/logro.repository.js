import { prisma } from '../config/prisma.js';

/** Datos de la cuenta con los que se calculan las insignias. */
export async function findActividad(usuarioId, db = prisma) {
  const [usuario, vendidos, aporte, premios, mensajes, favoritas] = await Promise.all([
    db.usuario.findUnique({ where: { usuarioId }, select: { creadoEn: true } }),
    db.ticket.findMany({
      where: { usuarioId, estado: 'VENDIDO' },
      select: { rifaId: true, rifa: { select: { causaId: true } } }
    }),
    db.pago.aggregate({
      where: { usuarioId, estado: 'CONFIRMADO' },
      _sum: { monto: true }
    }),
    db.premio.count({ where: { ticketGanador: { usuarioId } } }),
    db.mensajeApoyo.count({ where: { usuarioId, estado: 'PUBLICADO' } }),
    db.favorito.count({ where: { usuarioId } })
  ]);
  return { usuario, vendidos, aporte: aporte._sum.monto, premios, mensajes, favoritas };
}
