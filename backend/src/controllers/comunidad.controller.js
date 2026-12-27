import * as apoyoService from '../services/apoyo.service.js';
import * as favoritoService from '../services/favorito.service.js';
import * as logroService from '../services/logro.service.js';

/** Responde con lo que devuelve la acción y envía los errores al manejador común. */
const responder = (accion, estado = 200) => async (req, res, next) => {
  try {
    res.status(estado).json(await accion(req));
  } catch (err) {
    next(err);
  }
};

export const getFavoritos = responder((req) => favoritoService.listarFavoritos(req.user.usuarioId));
export const putFavorito = responder((req) =>
  favoritoService.guardarFavorito(req.user.usuarioId, req.params.rifaId)
);
export const deleteFavorito = responder((req) =>
  favoritoService.quitarFavorito(req.user.usuarioId, req.params.rifaId)
);

export const getApoyosPublicos = responder((req) => apoyoService.listarPublicados(req.query));
export const getMisApoyos = responder((req) => apoyoService.listarMios(req.user.usuarioId));
export const getApoyos = responder((req) => apoyoService.listarParaModerar(req.query));
export const postApoyo = responder(
  (req) => apoyoService.crearApoyo(req.user.usuarioId, req.body),
  201
);
export const patchApoyo = responder((req) =>
  apoyoService.moderarApoyo(req.user.usuarioId, req.params.id, req.body.estado)
);

export const getMisLogros = responder((req) => logroService.obtenerActividad(req.user.usuarioId));
