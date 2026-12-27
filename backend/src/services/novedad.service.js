import { AppError } from '../utils/AppError.js';
import { esAdmin } from '../utils/access.js';
import { leerImagen } from '../utils/imagen.js';
import { formatDecimal } from '../utils/money.js';
import { assertPropietarioORAdmin } from '../middlewares/authorize.js';
import { findCausaById } from '../repositories/causa.repository.js';
import { findRifaById } from '../repositories/rifa.repository.js';
import * as novedadRepo from '../repositories/novedad.repository.js';
import { withTransaction } from '../repositories/transaction.js';
import { registrar } from './auditoria.service.js';

/** En público se dice quién publica por su papel, sin mostrar su alias. */
function formatNovedad(n) {
  return {
    novedadId: n.novedadId,
    tipo: n.tipo,
    titulo: n.titulo,
    contenido: n.contenido,
    montoUsado: formatDecimal(n.montoUsado),
    tieneImagen: n.tieneImagen,
    creadoEn: n.creadoEn,
    publicadoPor: n.rifa?.usuarioCreadorId === n.autorId ? 'Organización' : 'Administración',
    causa: n.causa,
    rifa: n.rifa && { rifaId: n.rifa.rifaId, nombre: n.rifa.nombre }
  };
}

function formatGestion(n) {
  return { ...formatNovedad(n), publicada: n.publicada, autor: n.autor.alias };
}

function paginar({ items, total }, { page, limit }, formato) {
  return {
    items: items.map(formato),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 }
  };
}

const noExiste = () => new AppError(404, 'NEWS_NOT_FOUND', 'Novedad no encontrada.');

async function exigirGestion(usuario, novedadId) {
  const novedad = await novedadRepo.findNovedadById(novedadId);
  if (!novedad) throw noExiste();
  if (!esAdmin(usuario) && novedad.autorId !== usuario.usuarioId) {
    throw new AppError(403, 'FORBIDDEN', 'Solo puedes gestionar las novedades que publicaste.');
  }
  return novedad;
}

/**
 * Comprueba a qué se refiere la novedad. La causa sale de la rifa cuando esta tiene una.
 * Quien organiza solo publica sobre sus propias rifas.
 */
async function resolverVinculo(usuario, { causaId = null, rifaId = null }) {
  if (rifaId) {
    const rifa = await findRifaById(rifaId);
    if (!rifa) throw new AppError(404, 'RIFA_NOT_FOUND', 'Rifa no encontrada.');
    assertPropietarioORAdmin(usuario, rifa);
    return { rifaId, causaId: rifa.causaId ?? null };
  }
  if (!esAdmin(usuario)) {
    throw new AppError(400, 'RIFA_REQUIRED', 'Elige una de tus rifas para publicar la novedad.');
  }
  if (causaId && !(await findCausaById(causaId))) {
    throw new AppError(404, 'CAUSE_NOT_FOUND', 'Causa solidaria no encontrada.');
  }
  return { rifaId: null, causaId };
}

export async function listarPublicas(query) {
  const datos = await novedadRepo.findNovedades({ ...query, publicada: true });
  return paginar(datos, query, formatNovedad);
}

export async function obtenerPublica(novedadId) {
  const novedad = await novedadRepo.findNovedadById(novedadId);
  if (!novedad?.publicada) throw noExiste();
  return { novedad: formatNovedad(novedad) };
}

export async function obtenerImagen(novedadId) {
  const novedad = await novedadRepo.findImagen(novedadId);
  const imagen = novedad?.publicada && novedad.imagen ? leerImagen(novedad.imagen) : null;
  if (!imagen) throw new AppError(404, 'IMAGE_NOT_FOUND', 'Esta novedad no tiene foto.');
  return imagen;
}

export async function listarGestion(usuario, { estado, ...query }) {
  const datos = await novedadRepo.findNovedades({
    ...query,
    ...(estado ? { publicada: estado === 'PUBLICADA' } : {}),
    ...(esAdmin(usuario) ? {} : { autorId: usuario.usuarioId })
  });
  return paginar(datos, query, formatGestion);
}

/** Detalle para editar: incluye la foto aunque la novedad esté oculta. */
export async function obtenerGestion(usuario, novedadId) {
  const novedad = await exigirGestion(usuario, novedadId);
  const { imagen } = await novedadRepo.findImagen(novedadId);
  return { novedad: { ...formatGestion(novedad), imagen } };
}

export async function crear(usuario, data) {
  const vinculo = await resolverVinculo(usuario, data);
  const novedadId = await withTransaction(async (tx) => {
    const creada = await novedadRepo.createNovedad(
      { ...data, ...vinculo, autorId: usuario.usuarioId },
      tx
    );
    await registrar(tx, {
      usuarioId: usuario.usuarioId,
      entidad: 'Novedad',
      entidadId: creada.novedadId,
      accion: 'NOVEDAD_CREADA',
      detalle: { titulo: data.titulo, publicada: data.publicada }
    });
    return creada.novedadId;
  });
  return { novedad: formatGestion(await novedadRepo.findNovedadById(novedadId)) };
}

function accionDe(data) {
  if (Object.keys(data).length > 1 || data.publicada === undefined) return 'NOVEDAD_EDITADA';
  return data.publicada ? 'NOVEDAD_PUBLICADA' : 'NOVEDAD_OCULTA';
}

export async function actualizar(usuario, novedadId, data) {
  const actual = await exigirGestion(usuario, novedadId);
  const cambiaVinculo = data.causaId !== undefined || data.rifaId !== undefined;
  const vinculo = cambiaVinculo ? await resolverVinculo(usuario, { ...actual, ...data }) : {};
  await withTransaction(async (tx) => {
    await novedadRepo.updateNovedad(novedadId, { ...data, ...vinculo }, tx);
    await registrar(tx, {
      usuarioId: usuario.usuarioId,
      entidad: 'Novedad',
      entidadId: novedadId,
      accion: accionDe(data),
      detalle: { titulo: data.titulo ?? actual.titulo, campos: Object.keys(data) }
    });
  });
  return { novedad: formatGestion(await novedadRepo.findNovedadById(novedadId)) };
}

export async function eliminar(usuario, novedadId) {
  const { titulo } = await exigirGestion(usuario, novedadId);
  await withTransaction(async (tx) => {
    await novedadRepo.deleteNovedad(novedadId, tx);
    await registrar(tx, {
      usuarioId: usuario.usuarioId,
      entidad: 'Novedad',
      entidadId: novedadId,
      accion: 'NOVEDAD_ELIMINADA',
      detalle: { titulo }
    });
  });
  return { message: 'Novedad eliminada correctamente.' };
}
