import { Router } from 'express';
import {
  getCalendario,
  getEntregas,
  getParticipantes,
  getRifas,
  getVentas
} from '../controllers/gestion.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  calendarioQuerySchema,
  participantesQuerySchema,
  ventasQuerySchema
} from '../validators/gestion.validator.js';

const router = Router();

router.use(authenticate);

router.get('/rifas', authorize('rifas', 'administrar'), getRifas);
router.get('/entregas', authorize('ganadores', 'publicar'), getEntregas);
router.get(
  '/calendario',
  authorize('rifas', 'administrar'),
  validate(calendarioQuerySchema, 'query'),
  getCalendario
);
router.get(
  '/participantes',
  authorize('rifas', 'administrar'),
  validate(participantesQuerySchema, 'query'),
  getParticipantes
);
router.get('/ventas', authorize('reportes', 'leer'), validate(ventasQuerySchema, 'query'), getVentas);

export default router;
