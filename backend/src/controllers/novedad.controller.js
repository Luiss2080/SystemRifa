import * as novedadService from '../services/novedad.service.js';

/** Responde con lo que devuelve el servicio y pasa los errores al manejador común. */
const responder = (accion, estado = 200) => async (req, res, next) => {
  try {
    res.status(estado).json(await accion(req));
  } catch (err) {
    next(err);
  }
};

export const getNovedades = responder((req) => novedadService.listarPublicas(req.query));
export const getNovedad = responder((req) => novedadService.obtenerPublica(req.params.id));
export const getGestion = responder((req) => novedadService.listarGestion(req.user, req.query));
export const getGestionPorId = responder((req) =>
  novedadService.obtenerGestion(req.user, req.params.id)
);
export const postNovedad = responder((req) => novedadService.crear(req.user, req.body), 201);
export const patchNovedad = responder((req) =>
  novedadService.actualizar(req.user, req.params.id, req.body)
);
export const deleteNovedad = responder((req) =>
  novedadService.eliminar(req.user, req.params.id)
);

export async function getImagen(req, res, next) {
  try {
    const { mime, bytes } = await novedadService.obtenerImagen(req.params.id);
    // `no-cache` obliga a preguntar si la foto cambió; el ETag evita descargarla otra vez.
    res.set('Cache-Control', 'no-cache').type(mime).send(bytes);
  } catch (err) {
    next(err);
  }
}
