import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { publishLimiter } from '../middleware/rateLimit.middleware.js';
import * as publish from '../controllers/publish.controller.js';
const router = Router();
router.use(requireAuth);
router.get('/status', publish.status);
router.post('/', publishLimiter, publish.publishNow);
export default router;
