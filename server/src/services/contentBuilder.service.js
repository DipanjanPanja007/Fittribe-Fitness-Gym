import { v2 as cloudinary } from 'cloudinary';
import Setting from '../models/Setting.js';
import { publicContact } from '../utils/contact.js';
import GalleryImage from '../models/GalleryImage.js';
import { LIST_RESOURCES } from '../config/resources.js';
import { SETTING_KEYS } from '../validators/settings.validator.js';
// One picture in one format and size. Cloudinary creates it on first request and keeps it on its CDN.
// WebP is smaller and faster; JPEG is the fallback for browsers that cannot show WebP. q_auto:good = small file, good quality.
const variant = (id, width, format) => cloudinary.url(id, { secure: true, fetch_format: format, quality: 'auto:good', width, crop: 'limit' });
// Gallery photo as the website needs it: a small version for the grid (600 px) and a big one for the viewer (1600 px),
// each in WebP and JPEG. `url` is the older single link, kept so older website copies still work.
const toGalleryItem = (g) => ({
  id: g.id, alt: g.alt, url: g.url,
  thumb: { webp: variant(g.id, 600, 'webp'), jpg: variant(g.id, 600, 'jpg') },
  full: { webp: variant(g.id, 1600, 'webp'), jpg: variant(g.id, 1600, 'jpg') },
});
// Turns a database document into the plain object used by the API and by content.json.
export const toItem = (doc) => {
  const { _id, __v, order, createdAt, updatedAt, ...item } = doc.toObject();
  return item;
};
// Reads EVERY collection and assembles the complete content.json.
// Flow: admin saves -> database updated -> buildContent() -> published to Cloudinary -> visitors read it.
// publicView = true builds the file visitors read: the phone number becomes display text, a tel: number and a WhatsApp number.
export async function buildContent(meta, publicView = false) {
  const [settings, lists, gallery] = await Promise.all([
    Setting.find(),
    Promise.all(LIST_RESOURCES.map(async ({ key, Model }) => [key, (await Model.find().sort('order')).map(toItem)])),
    GalleryImage.find().sort('order'),
  ]);
  const s = Object.fromEntries(settings.map((d) => [d._id, d.value]));
  const out = {
    ...(meta ? { meta } : {}), // { version, publishedAt } so you can see which copy a visitor got
    timezone: s.timezone || 'Asia/Kolkata',
    ...Object.fromEntries(SETTING_KEYS.map((k) => [k, s[k] ?? null])),
    contact: publicView && s.contact ? publicContact(s.contact) : (s.contact ?? null),
    ...Object.fromEntries(lists),
    gallery: gallery.map(toGalleryItem),
  };
  // Visitors only get offers that are switched on and have not ended yet (the admin panel still sees all of them)
  if (publicView) out.offers = out.offers.filter((o) => o.active !== false && new Date(o.expiresAt) > new Date());
  return out;
}
