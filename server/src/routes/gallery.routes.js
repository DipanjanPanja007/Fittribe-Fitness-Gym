import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import * as gallery from '../controllers/gallery.controller.js';
const router = Router();
router.use(requireAuth);
router.get('/', gallery.list);
router.post('/', gallery.add);
router.delete('/:id', gallery.remove);
export default router;
