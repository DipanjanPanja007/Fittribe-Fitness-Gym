import mongoose from 'mongoose';
import ActivityLog from '../models/ActivityLog.js';
import { activityQuery } from '../validators/activity.validator.js';
// GET /api/activity?page=&limit=&by=&area=&from=&to=   (admins only) newest first
export async function list(req, res) {
  const f = activityQuery.parse(req.query);
  const filter = {};
  if (f.by) filter.by = f.by;
  if (f.area) filter.area = f.area;
  if (f.from || f.to) filter.at = mongoose.trusted({ ...(f.from ? { $gte: f.from } : {}), ...(f.to ? { $lte: f.to } : {}) });
  const [items, total, people, areas] = await Promise.all([
    ActivityLog.find(filter).sort({ at: -1 }).skip((f.page - 1) * f.limit).limit(f.limit).lean(),
    ActivityLog.countDocuments(filter),
    ActivityLog.distinct('by'),   // for the filter drop-downs
    ActivityLog.distinct('area'),
  ]);
  res.json({ items, total, page: f.page, pages: Math.max(1, Math.ceil(total / f.limit)), people, areas });
}
