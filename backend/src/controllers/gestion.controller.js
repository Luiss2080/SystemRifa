import * as gestionService from '../services/gestion.service.js';

/** Responde 200 con lo que devuelve el servicio. */
const responder = (consultar) => async (req, res, next) => {
  try {
    res.status(200).json(await consultar(req));
  } catch (err) {
    next(err);
  }
};

export const getRifas = responder((req) => gestionService.listarRifas(req.user));
export const getEntregas = responder((req) => gestionService.listarEntregas(req.user));
export const getCalendario = responder((req) => gestionService.obtenerCalendario(req.user, req.query));
export const getParticipantes = responder((req) =>
  gestionService.listarParticipantes(req.user, req.query)
);
export const getVentas = responder((req) => gestionService.obtenerVentasPorDia(req.user, req.query));
