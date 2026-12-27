import { v2 as cloudinary } from 'cloudinary';
import GalleryImage from '../models/GalleryImage.js';
import Trainer from '../models/Trainer.js';
import PublishState from '../models/PublishState.js';
import { env } from '../config/env.js';
import { MAX_BYTES } from '../config/cloud.js';
import { httpErr } from '../utils/httpError.js';
// Throws unless the uploaded file exists and is a small jpg/png/webp. Bad files are deleted.
export async function verifyImage(publicId, maxBytes = MAX_BYTES) {
  let info;
  try { info = await cloudinary.api.resource(publicId); } catch (e) {
    console.error('Cloudinary lookup failed:', e.error?.message || e.message);
    throw httpErr(400, 'Image not found');
  }
  if (info.bytes > maxBytes || !['jpg', 'png', 'webp'].includes(info.format)) {
    await destroyImage(publicId);
    throw httpErr(400, 'Image must be jpg, png or webp and under 800 KB');
  }
  return info;
}
// Deletes one file from Cloudinary (never throws)
export const destroyImage = (publicId) => cloudinary.uploader.destroy(publicId).catch(() => {});
// Safety net: deletes files in our folder that no gallery photo or trainer uses (abandoned uploads).
// Only files older than one hour are touched, so an upload that is still being attached is safe.
let last = 0;
export async function cleanupOrphans() {
  if (Date.now() - last < 10 * 60_000) return;
  last = Date.now();
  try {
    if (!(await PublishState.findById('state'))?.version) return; // database not filled yet: do nothing
    const [gallery, trainers] = await Promise.all([GalleryImage.find({}, 'id'), Trainer.find({}, 'photoId')]);
    const used = new Set([...gallery.map((g) => g.id), ...trainers.map((t) => t.photoId)].filter(Boolean));
    const r = await cloudinary.api.resources({ type: 'upload', prefix: `${env.FOLDER}/`, max_results: 500 });
    const stale = r.resources.filter((x) => !used.has(x.public_id) && Date.now() - new Date(x.created_at) > 60 * 60_000).map((x) => x.public_id);
    if (stale.length) await cloudinary.api.delete_resources(stale);
  } catch (e) { console.error('Image cleanup failed:', e.message); }
}
