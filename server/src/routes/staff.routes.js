import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.middleware.js';
import { strictLimiter } from '../middleware/rateLimit.middleware.js';
import * as staff from '../controllers/staff.controller.js';
const router = Router();
router.use(requireAuth, requireAdmin); // only admins can manage people
router.get('/', staff.list);
router.post('/invite', strictLimiter, staff.invite);
router.post('/verify', strictLimiter, staff.verify);
router.post('/resign', staff.resign);
router.patch('/:id', staff.update);
router.delete('/:id', staff.remove);
export default router;
