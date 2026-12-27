import { Router } from 'express';
import { csrf } from '../middleware/csrf.middleware.js';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import staffRoutes from './staff.routes.js';
import contentRoutes from './content.routes.js';
import settingsRoutes from './settings.routes.js';
import plansRoutes from './plans.routes.js';
import trainersRoutes from './trainers.routes.js';
import timetableRoutes from './timetable.routes.js';
import facilitiesRoutes from './facilities.routes.js';
import faqsRoutes from './faqs.routes.js';
import reviewsRoutes from './reviews.routes.js';
import offersRoutes from './offers.routes.js';
import galleryRoutes from './gallery.routes.js';
import uploadsRoutes from './uploads.routes.js';
import publishRoutes from './publish.routes.js';
import activityRoutes from './activity.routes.js';
const router = Router();
router.use('/health', healthRoutes);
router.use(csrf); // from here on, every write request needs the custom header
// people and login
router.use('/auth', authRoutes);
router.use('/staff', staffRoutes);
// website content, one endpoint group per feature (every save also publishes content.json)
router.use('/content', contentRoutes);     // read everything (for the admin panel)
router.use('/settings', settingsRoutes);   // brand, contact, social, offer, about, rating, plansNote, schedule
router.use('/plans', plansRoutes);
router.use('/trainers', trainersRoutes);
router.use('/timetable', timetableRoutes);
router.use('/facilities', facilitiesRoutes);
router.use('/faqs', faqsRoutes);
router.use('/reviews', reviewsRoutes);
router.use('/offers', offersRoutes);       // offer popups (each has an end date)
router.use('/gallery', galleryRoutes);
router.use('/uploads', uploadsRoutes);     // signed Cloudinary uploads
router.use('/activity', activityRoutes);   // activity log (admins only)
router.use('/publish', publishRoutes);     // publish status and "Publish now"
export default router;
