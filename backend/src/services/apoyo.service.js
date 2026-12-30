import { AppError } from '../utils/AppError.js';
import * as apoyoRepo from '../repositories/apoyo.repository.js';
import { findCausaById } from '../repositories/causa.repository.js';
import { withTransaction } from '../repositories/transaction.js';
import * as auditoriaService from './auditoria.service.js';

const MAX_PENDIENTES = 3;

const formatApoyo = ({ mensajeId, texto, estado, creadoEn, usuario, causa }) => ({
  mensajeId,
  texto,
  estado,
  creadoEn,
  alias: usuario.alias,
  causa
});

export async function crearApoyo(usuarioId, { causaId, texto }) {
  if (!(await findCausaById(causaId))) {
    throw new AppError(404, 'CAUSE_NOT_FOUND', 'Causa solidaria no encontrada.');
  }
  if ((await apoyoRepo.countPendientesDeUsuario(usuarioId)) >= MAX_PENDIENTES) {
    throw new AppError(
      409,
      'TOO_MANY_PENDING',
      `Ya tienes ${MAX_PENDIENTES} mensajes en revisión. Espera a que se publiquen para enviar otro.`
    );
  }
  return { apoyo: formatApoyo(await apoyoRepo.createApoyo({ usuarioId, causaId, texto })) };
}

/** Lo que ve cualquier visitante: solo mensajes ya revisados. */
export async function listarPublicados({ causaId, limit }) {
  const where = { estado: 'PUBLICADO', ...(causaId ? { causaId } : {}) };
  const items = await apoyoRepo.findApoyos({ where, take: limit });
  return { items: items.map(formatApoyo) };
}

export async function listarMios(usuarioId) {
  const items = await apoyoRepo.findApoyos({ where: { usuarioId }, take: 50 });
  return { items: items.map(formatApoyo) };
}

export async function listarParaModerar({ page, limit, estado }) {
  const where = estado ? { estado } : {};
  const [items, total] = await Promise.all([
    apoyoRepo.findApoyos({ where, skip: (page - 1) * limit, take: limit }),
    apoyoRepo.countApoyos(where)
  ]);
  return {
    items: items.map(formatApoyo),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) }
  };
}

export async function moderarApoyo(adminId, mensajeId, estado) {
  const actual = await apoyoRepo.findApoyoById(mensajeId);
  if (!actual) {
    throw new AppError(404, 'MESSAGE_NOT_FOUND', 'Mensaje no encontrado.');
  }
  const apoyo = await withTransaction(async (tx) => {
    const actualizado = await apoyoRepo.updateEstadoApoyo(mensajeId, estado, tx);
    await auditoriaService.registrar(tx, {
      usuarioId: adminId,
      entidad: 'mensaje_apoyo',
      entidadId: mensajeId,
      accion: 'MODERAR_APOYO',
      detalle: { estadoAnterior: actual.estado, estadoNuevo: estado }
    });
    return actualizado;
  });
  return { apoyo: formatApoyo(apoyo) };
}
