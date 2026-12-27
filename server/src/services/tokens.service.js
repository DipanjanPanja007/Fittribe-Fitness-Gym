import jwt from 'jsonwebtoken';
import Session from '../models/Session.js';
import { env } from '../config/env.js';
import { rand, sha } from '../utils/crypto.js';
const base = { httpOnly: true, secure: env.PROD, sameSite: env.COOKIE_SAMESITE || 'lax' };
export async function startSession(res, userId) {
  const raw = rand();
  await Session.create({ userId, tokenHash: sha(raw), expiresAt: new Date(Date.now() + 7 * 864e5) });
  res.cookie('at', jwt.sign({ sub: String(userId) }, env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '15m' }), { ...base, maxAge: 15 * 60e3 });
  res.cookie('rt', raw, { ...base, path: '/api/auth', maxAge: 7 * 864e5 });
}
export const endCookies = (res) => { res.clearCookie('at', base); res.clearCookie('rt', { ...base, path: '/api/auth' }); };
export const verifyAccess = (t) => jwt.verify(t, env.JWT_SECRET, { algorithms: ['HS256'] });
