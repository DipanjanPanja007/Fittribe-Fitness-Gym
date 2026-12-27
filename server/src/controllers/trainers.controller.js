import { v2 as cloudinary } from 'cloudinary';
import { makeListController } from './list.controller.js';
import Trainer from '../models/Trainer.js';
import { trainerItem } from '../validators/lists.validator.js';
import { verifyImage } from '../services/cloudStore.service.js';
// Trainers: the standard list handlers plus photo handling. Endpoints: /api/trainers
export default makeListController({
  Model: Trainer, itemSchema: trainerItem, max: 20, area: 'trainers',
  hooks: {
    ownedImages: (t) => (t.photoId ? [t.photoId] : []), // when a trainer or photo is removed, this file is deleted from Cloudinary
    async prepare(items, existing) {
      const known = new Set(existing.map((t) => t.photoId));
      for (const t of items) {
        if (t.photoId && !known.has(t.photoId)) await verifyImage(t.photoId); // a NEW upload must exist, be small and be jpg/png/webp
        // The picture link is built here, never trusted from the browser
        if (t.photoId) t.photo = cloudinary.url(t.photoId, { secure: true, fetch_format: 'auto', quality: 'auto', width: 800, crop: 'limit' });
        else delete t.photo;
      }
    },
  },
});
