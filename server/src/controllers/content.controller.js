import { buildContent } from '../services/contentBuilder.service.js';
// GET /api/content -> the current content straight from the database (what the admin panel edits).
// Visitors never call this: they read the published content.json file.
export async function getContent(_req, res) {
  res.json(await buildContent());
}
