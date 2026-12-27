import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.middleware.js';
import * as activity from '../controllers/activity.controller.js';
const router = Router();
router.get('/', requireAuth, requireAdmin, activity.list); // admins only: staff cannot read the log
export default router;
