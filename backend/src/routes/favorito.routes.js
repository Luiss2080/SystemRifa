import { Router } from 'express';
import { deleteFavorito, getFavoritos, putFavorito } from '../controllers/comunidad.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validate } from '../middlewares/validate.js';
import { rifaIdParamSchema } from '../validators/comunidad.validator.js';

const router = Router();

router.use(authenticate);
router.get('/', getFavoritos);
router.put('/:rifaId', validate(rifaIdParamSchema, 'params'), putFavorito);
router.delete('/:rifaId', validate(rifaIdParamSchema, 'params'), deleteFavorito);

export default router;
