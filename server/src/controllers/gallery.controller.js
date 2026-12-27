import { v2 as cloudinary } from 'cloudinary';
import GalleryImage from '../models/GalleryImage.js';
import { publishAfterSave } from '../services/publisher.service.js';
import { logActivity } from '../services/activity.service.js';
import { verifyImage, destroyImage } from '../services/cloudStore.service.js';
import { httpErr } from '../utils/httpError.js';
import { MAX_IMAGES } from '../config/cloud.js';
import { galleryAddBody, galleryIdPattern } from '../validators/gallery.validator.js';
const show = (g) => ({ id: g.id, alt: g.alt, url: g.url });

// GET /api/gallery
export async function list(_req, res) {
  res.json({ items: (await GalleryImage.find().sort('order')).map(show), max: MAX_IMAGES });
}

// POST /api/gallery  body: { publicId, alt }  (the browser already uploaded the file to Cloudinary)
export async function add(req, res) {
  const b = galleryAddBody.parse(req.body);
  if (await GalleryImage.exists({ id: b.publicId })) throw httpErr(409, 'This photo is already in the gallery');
  const info = await verifyImage(b.publicId); // must exist, be jpg/png/webp and small
  const url = cloudinary.url(info.public_id, { secure: true, fetch_format: 'auto', quality: 'auto', width: 1000, crop: 'limit' });
  // The 12-photo limit is enforced by the unique "slot" number: only 12 slots exist, so a 13th insert cannot succeed.
  for (let attempt = 0; attempt < 3; attempt++) {
    const rows = await GalleryImage.find({}, 'slot order');
    const used = new Set(rows.map((r) => r.slot));
    const slot = [...Array(MAX_IMAGES).keys()].find((n) => !used.has(n));
    if (slot === undefined) { await destroyImage(b.publicId); throw httpErr(409, `Gallery is full (${MAX_IMAGES} photos). Delete a photo to add a new one.`); }
    try {
      const order = rows.reduce((m, r) => Math.max(m, r.order), -1) + 1;
      await GalleryImage.create({ id: info.public_id, slot, order, alt: b.alt, url });
      await logActivity(req, { action: 'created', area: 'gallery', target: b.alt || info.public_id, summary: 'Added a gallery photo', changes: [{ field: 'photo', from: '', to: info.public_id }] });
      return res.status(201).json({ ok: true, saved: true, item: { id: info.public_id, alt: b.alt, url }, ...(await publishAfterSave()) });
    } catch (e) {
      if (e.code !== 11000) throw e; // 11000 = two people took the same slot at once: try the next free one
    }
  }
  throw httpErr(409, 'Please try again');
}

// DELETE /api/gallery/:id  -> removes it from the database AND from Cloudinary
export async function remove(req, res) {
  const id = req.params.id; // Express already decoded %2F; the pattern below rejects anything unexpected
  if (!galleryIdPattern.test(id)) throw httpErr(400, 'Invalid id');
  const doc = await GalleryImage.findOneAndDelete({ id });
  if (!doc) throw httpErr(404, 'Not found');
  await destroyImage(id);
  await logActivity(req, { action: 'deleted', area: 'gallery', target: doc.alt || id, summary: 'Deleted a gallery photo', changes: [{ field: 'photo', from: id, to: '' }] });
  res.json({ ok: true, saved: true, ...(await publishAfterSave()) });
}
