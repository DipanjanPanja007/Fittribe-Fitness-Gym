import User from '../models/User.js';
import { verifyAccess } from '../services/tokens.service.js';
import { httpErr } from '../utils/httpError.js';
export async function requireAuth(req, _res, next) {
  let id;
  try { id = verifyAccess(req.cookies?.at).sub; } catch { throw httpErr(401, 'Please log in'); }
  const u = await User.findById(id); // role and status are re-checked on every request
  if (!u || u.status !== 'active') throw httpErr(401, 'Please log in');
  req.user = u; next();
}
export const requireAdmin = (req, _res, next) => {
  if (req.user.role !== 'admin') throw httpErr(403, 'Admins only');
  next();
};
