import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { uploadLimiter } from '../middleware/rateLimit.middleware.js';
import * as uploads from '../controllers/uploads.controller.js';
const router = Router();
router.post('/signature', requireAuth, uploadLimiter, uploads.signature);
export default router;
