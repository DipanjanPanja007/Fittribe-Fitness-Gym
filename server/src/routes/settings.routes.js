import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import * as settings from '../controllers/settings.controller.js';
const router = Router();
router.use(requireAuth);
router.get('/:key', settings.getSetting); // brand, contact, social, offer, about, rating, plansNote, schedule
router.put('/:key', settings.saveSetting);
export default router;
