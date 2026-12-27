import app from './app.js';
import { connectOrExit } from './config/db.js';
import { env } from './config/env.js';
import User from './models/User.js';
import { Meta } from './models/Content.js';
import { retryIfDirty, contentUrl } from './services/publisher.service.js';
import { runMigrations } from './services/migrations.service.js';
import { startOfferExpiry } from './services/offerExpiry.service.js';
await connectOrExit();
await runMigrations(); // small data fixes, safe to run on every start
// keep the last-admin counter in sync with the real number of active admins
await Meta.updateOne({ _id: 'admins' }, { $set: { count: await User.countDocuments({ role: 'admin', status: 'active' }) } }, { upsert: true });
app.listen(env.PORT, () => {
  console.log(`API on :${env.PORT}`);
  console.log(`Public content file (client/.env must use exactly this as VITE_CONTENT_URL):\n  ${contentUrl()}`);
  retryIfDirty(); // if the last upload failed, try again now
  startOfferExpiry(); // removes offers whose end time has passed, now and every minute
});
