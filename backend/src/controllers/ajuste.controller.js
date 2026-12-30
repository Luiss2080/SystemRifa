import * as ajusteService from '../services/ajuste.service.js';

export async function getAjustesPublicos(_req, res, next) {
  try {
    res.status(200).json(await ajusteService.obtenerPublicos());
  } catch (err) {
    next(err);
  }
}

export async function getCobro(_req, res, next) {
  try {
    res.status(200).json(await ajusteService.obtenerCobro());
  } catch (err) {
    next(err);
  }
}

export async function getAjustes(_req, res, next) {
  try {
    res.status(200).json(await ajusteService.obtenerTodos());
  } catch (err) {
    next(err);
  }
}

export async function putAjuste(req, res, next) {
  try {
    const { clave } = req.params;
    res.status(200).json(await ajusteService.guardarAjuste(req.user.usuarioId, clave, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteAjuste(req, res, next) {
  try {
    const { clave } = req.params;
    res.status(200).json(await ajusteService.restablecerAjuste(req.user.usuarioId, clave));
  } catch (err) {
    next(err);
  }
}
