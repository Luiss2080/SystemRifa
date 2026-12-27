import { Router } from 'express';
import {
  getApoyos,
  getApoyosPublicos,
  getMisApoyos,
  patchApoyo,
  postApoyo
} from '../controllers/comunidad.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  crearApoyoSchema,
  listarApoyosPublicosQuerySchema,
  listarApoyosQuerySchema,
  moderarApoyoSchema
} from '../validators/comunidad.validator.js';
import { idParamSchema } from '../validators/usuario.validator.js';

const router = Router();

router.get('/publicos', validate(listarApoyosPublicosQuerySchema, 'query'), getApoyosPublicos);
router.get('/mios', authenticate, getMisApoyos);
router.post('/', authenticate, validate(crearApoyoSchema), postApoyo);

router.get(
  '/',
  authenticate,
  authorize('apoyos', 'moderar'),
  validate(listarApoyosQuerySchema, 'query'),
  getApoyos
);
router.patch(
  '/:id/estado',
  authenticate,
  authorize('apoyos', 'moderar'),
  validate(idParamSchema, 'params'),
  validate(moderarApoyoSchema),
  patchApoyo
);

export default router;
