import { Router } from 'express';
import { getMisLogros } from '../controllers/comunidad.controller.js';
import { authenticate } from '../middlewares/authenticate.js';

const router = Router();

router.get('/mios', authenticate, getMisLogros);

export default router;
