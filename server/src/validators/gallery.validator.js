import { z } from 'zod';
import { GALLERY } from '../config/cloud.js';
export const galleryIdPattern = new RegExp(`^${GALLERY}/[A-Za-z0-9_-]{1,100}$`);
// Body for attaching an already-uploaded photo to the gallery
export const galleryAddBody = z.object({ publicId: z.string().regex(galleryIdPattern), alt: z.string().trim().max(120).default('') }).strict();
// Body for asking for a signed upload (which Cloudinary folder the photo goes to)
export const uploadSignatureBody = z.object({ kind: z.enum(['gallery', 'trainer']).default('gallery') }).strict();
