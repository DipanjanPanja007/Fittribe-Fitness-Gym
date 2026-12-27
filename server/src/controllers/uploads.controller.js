import { v2 as cloudinary } from 'cloudinary';
import { GALLERY, TRAINERS } from '../config/cloud.js';
import { uploadSignatureBody } from '../validators/gallery.validator.js';
// POST /api/uploads/signature  body: { kind: 'gallery' | 'trainer' }
// Returns a signed request so the browser can upload straight to Cloudinary. Only our folders and image types are allowed.
export function signature(req, res) {
  const { kind } = uploadSignatureBody.parse(req.body ?? {});
  const p = { allowed_formats: 'jpg,png,webp', folder: kind === 'trainer' ? TRAINERS : GALLERY, timestamp: Math.round(Date.now() / 1000) };
  const c = cloudinary.config();
  res.json({ ...p, signature: cloudinary.utils.api_sign_request(p, c.api_secret), apiKey: c.api_key, cloudName: c.cloud_name });
}
