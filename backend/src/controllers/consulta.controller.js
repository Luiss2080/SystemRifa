import * as consultaService from '../services/consulta.service.js';

export async function postConsulta(req, res, next) {
  try {
    res.status(201).json(await consultaService.enviarConsulta(req.user, req.body));
  } catch (err) {
    next(err);
  }
}

export async function getMisConsultas(req, res, next) {
  try {
    res.status(200).json(await consultaService.listarMisConsultas(req.user.usuarioId, req.query));
  } catch (err) {
    next(err);
  }
}

export async function getConsultas(req, res, next) {
  try {
    res.status(200).json(await consultaService.listarConsultas(req.query));
  } catch (err) {
    next(err);
  }
}

export async function getResumenConsultas(_req, res, next) {
  try {
    res.status(200).json(await consultaService.resumirConsultas());
  } catch (err) {
    next(err);
  }
}

export async function patchConsulta(req, res, next) {
  try {
    const { id } = req.params;
    res.status(200).json(await consultaService.atenderConsulta(req.user.usuarioId, id, req.body));
  } catch (err) {
    next(err);
  }
}
