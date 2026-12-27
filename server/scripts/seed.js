// Run: npm run seed   (safe to run again)
// 1. creates the FIRST admin (ADMIN_EMAIL) if no admin exists
// 2. fills the new per-feature collections ONCE, using your existing data first (the old single "main" document),
//    then the sample data from client/public/content.json for anything missing
// 3. publishes content.json to Cloudinary and prints its address
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { connectOrExit } from '../src/config/db.js';
import User from '../src/models/User.js';
import { Content, Meta } from '../src/models/Content.js';
import Setting from '../src/models/Setting.js';
import GalleryImage from '../src/models/GalleryImage.js';
import { LIST_RESOURCES } from '../src/config/resources.js';
import { SETTING_KEYS } from '../src/validators/settings.validator.js';
import { hashPw } from '../src/utils/crypto.js';
import { publish } from '../src/services/publisher.service.js';
import { runMigrations } from '../src/services/migrations.service.js';

await connectOrExit();
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env;
if (!email) { console.error('Set ADMIN_EMAIL in .env (the first admin)'); process.exit(1); }
if (pw && pw.length < 10) { console.error('ADMIN_PASSWORD must be 10+ characters (or leave it empty)'); process.exit(1); }

// 1. first admin
if (!(await User.exists({ role: 'admin' }))) {
  await User.create({ email, role: 'admin', ...(pw ? { passwordHash: hashPw(pw) } : {}) });
  await Meta.updateOne({ _id: 'admins' }, { $set: { count: 1 } }, { upsert: true });
  console.log(`First admin created: ${email}`);
}

// 2. content, only the first time (the "seeded" marker stops deleted items from coming back)
if (!(await Meta.findById('seeded'))) {
  const sample = JSON.parse(await readFile(new URL('../../client/public/content.json', import.meta.url), 'utf-8'));
  const legacy = (await Content.findById('main'))?.data || {}; // data saved by the older version of this project
  const pick = (key) => legacy[key] ?? sample[key];

  for (const key of [...SETTING_KEYS, 'timezone']) { // single-value sections
    if (pick(key) !== undefined && !(await Setting.exists({ _id: key }))) await Setting.create({ _id: key, value: pick(key) });
  }
  for (const { key, Model } of LIST_RESOURCES) { // list features: plans, trainers, timetable, facilities, faqs, reviews
    if (await Model.countDocuments()) continue;
    const items = (pick(key) || []).map((it, i) => ({ ...it, id: it.id || randomUUID().slice(0, 8), order: i }));
    if (items.length) await Model.insertMany(items);
  }
  if (!(await GalleryImage.countDocuments())) { // gallery photos (max 12)
    const photos = (pick('gallery') || []).slice(0, 12).map((g, i) => ({ id: g.id, alt: g.alt || '', url: g.url, slot: i, order: i }));
    if (photos.length) await GalleryImage.insertMany(photos);
  }
  await Meta.updateOne({ _id: 'seeded' }, { $set: { count: 1 } }, { upsert: true });
  console.log('Content copied into the database collections');
}

await runMigrations();
// 3. publish
try {
  const r = await publish({ cleanup: false });
  console.log(`Published content.json (version ${r.version}).\nPut this in client/.env as VITE_CONTENT_URL:\n  ${r.url}`);
} catch (e) { console.log('Not published yet (check CLOUDINARY_URL and the Master Admin role):', e.message); }
await mongoose.disconnect();
