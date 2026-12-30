import { Router } from 'express';
import {
  getConsultas,
  getMisConsultas,
  getResumenConsultas,
  patchConsulta,
  postConsulta
} from '../controllers/consulta.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { consultasRateLimiter } from '../middlewares/rateLimit.js';
import { validate } from '../middlewares/validate.js';
import {
  atenderConsultaSchema,
  crearConsultaSchema,
  listarConsultasQuerySchema,
  misConsultasQuerySchema
} from '../validators/consulta.validator.js';
import { idParamSchema } from '../validators/usuario.validator.js';

const router = Router();

/** La consulta es pública, pero si llega una sesión se asocia a esa cuenta. */
function sesionOpcional(req, res, next) {
  return req.headers.authorization ? authenticate(req, res, next) : next();
}

router.post('/', sesionOpcional, validate(crearConsultaSchema), consultasRateLimiter, postConsulta);

router.use(authenticate);
router.get('/mias', validate(misConsultasQuerySchema, 'query'), getMisConsultas);

router.use(authorize('consultas', 'atender'));
router.get('/', validate(listarConsultasQuerySchema, 'query'), getConsultas);
router.get('/resumen', getResumenConsultas);
router.patch('/:id', validate(idParamSchema, 'params'), validate(atenderConsultaSchema), patchConsulta);

export default router;
