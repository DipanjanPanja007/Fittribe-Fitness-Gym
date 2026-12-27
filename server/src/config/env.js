const e = process.env;
for (const k of ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_ORIGIN', 'CLOUDINARY_URL', 'BREVO_API_KEY', 'MAIL_FROM', 'CLOUDINARY_FOLDER']) {
  if (!e[k]) { console.error(`Missing env var: ${k}`); process.exit(1); }
}
if (e.JWT_SECRET.length < 32) { console.error('JWT_SECRET must be 32+ characters'); process.exit(1); }
const folder = e.CLOUDINARY_FOLDER;
if (!/^[a-z0-9][a-z0-9_-]{0,40}$/.test(folder)) { console.error('CLOUDINARY_FOLDER may only contain a-z, 0-9, - and _'); process.exit(1); }
// CLIENT_ORIGIN may hold several addresses separated by commas (for example www and non-www)
const origins = e.CLIENT_ORIGIN.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
export const env = { ...e, PROD: e.NODE_ENV === 'production', PORT: Number(e.PORT) || 5000, FOLDER: folder, ORIGINS: origins };
