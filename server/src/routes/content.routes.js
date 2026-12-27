import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import * as content from '../controllers/content.controller.js';
const router = Router();
router.get('/', requireAuth, content.getContent);
export default router;
