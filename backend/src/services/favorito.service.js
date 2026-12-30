import { AppError } from '../utils/AppError.js';
import * as favoritoRepo from '../repositories/favorito.repository.js';
import { findRifaOwnershipById } from '../repositories/rifa.repository.js';
import { formatRifaPublica } from './rifa.service.js';

export async function listarFavoritos(usuarioId) {
  const { items, libres } = await favoritoRepo.findFavoritos(usuarioId);
  return {
    items: items.map(({ rifa, creadoEn }) =>
      formatRifaPublica(rifa, {
        ticketsDisponibles: libres.get(rifa.rifaId) ?? 0,
        guardadaEn: creadoEn
      })
    )
  };
}

export async function guardarFavorito(usuarioId, rifaId) {
  if (!(await findRifaOwnershipById(rifaId))) {
    throw new AppError(404, 'RIFA_NOT_FOUND', 'Rifa no encontrada.');
  }
  await favoritoRepo.guardarFavorito(usuarioId, rifaId);
  return { rifaId, favorita: true };
}

export async function quitarFavorito(usuarioId, rifaId) {
  await favoritoRepo.quitarFavorito(usuarioId, rifaId);
  return { rifaId, favorita: false };
}
