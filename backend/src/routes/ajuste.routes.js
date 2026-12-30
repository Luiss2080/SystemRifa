import { Router } from 'express';
import {
  deleteAjuste,
  getAjustes,
  getAjustesPublicos,
  getCobro,
  putAjuste
} from '../controllers/ajuste.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { ESQUEMAS_AJUSTE, claveParamSchema } from '../validators/ajuste.validator.js';

const router = Router();

/** El cuerpo se valida con el esquema de la clave que viene en la ruta. */
function validarValor(req, res, next) {
  return validate(ESQUEMAS_AJUSTE[req.params.clave])(req, res, next);
}

router.get('/', getAjustesPublicos);

router.use(authenticate);
router.get('/cobro', getCobro);

router.use(authorize('ajustes', 'administrar'));
router.get('/todos', getAjustes);
router.put('/:clave', validate(claveParamSchema, 'params'), validarValor, putAjuste);
router.delete('/:clave', validate(claveParamSchema, 'params'), deleteAjuste);

export default router;
