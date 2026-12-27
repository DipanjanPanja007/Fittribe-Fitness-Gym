import { httpErr } from '../utils/httpError.js';
// A custom header blocks cross-site form posts; CORS blocks cross-site scripts.
export const csrf = (req, _res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('x-requested-with') !== 'gym') throw httpErr(403, 'Blocked request');
  next();
};
