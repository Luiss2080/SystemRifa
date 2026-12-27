import { Router } from 'express';
import * as novedad from '../controllers/novedad.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  actualizarNovedadSchema,
  crearNovedadSchema,
  gestionNovedadesQuerySchema,
  listarNovedadesQuerySchema
} from '../validators/novedad.validator.js';
import { idParamSchema } from '../validators/usuario.validator.js';

const router = Router();
const conId = validate(idParamSchema, 'params');
const publica = [authenticate, authorize('novedades', 'publicar')];

router.get('/', validate(listarNovedadesQuerySchema, 'query'), novedad.getNovedades);
router.get(
  '/gestion',
  publica,
  validate(gestionNovedadesQuerySchema, 'query'),
  novedad.getGestion
);
router.get('/gestion/:id', publica, conId, novedad.getGestionPorId);
router.get('/:id', conId, novedad.getNovedad);
router.get('/:id/imagen', conId, novedad.getImagen);

router.post('/', publica, validate(crearNovedadSchema), novedad.postNovedad);
router.patch('/:id', publica, conId, validate(actualizarNovedadSchema), novedad.patchNovedad);
router.delete('/:id', publica, conId, novedad.deleteNovedad);

export default router;
