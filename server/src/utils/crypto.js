import { scryptSync, randomBytes, randomInt, createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';
const cost = (n) => ({ N: 2 ** n, r: 8, p: 1, maxmem: 128 * 1024 * 1024 });
export const hashPw = (p) => { const s = randomBytes(16); return `${s.toString('hex')}:${scryptSync(p, s, 64, cost(15)).toString('hex')}:15`; };
export const checkPw = (p, stored) => {
  const [s, h, n] = (stored || '00:00').split(':'); // third part = scrypt cost, absent in older hashes
  const a = scryptSync(p, Buffer.from(s, 'hex'), 64, cost(Number(n) || 14)), b = Buffer.from(h, 'hex');
  return !!stored && a.length === b.length && timingSafeEqual(a, b);
};
// Codes and tokens are stored only as hashes. The hashing key is derived from JWT_SECRET but is a different key,
// so one secret is not used for two different jobs.
const HASH_KEY = createHmac('sha256', env.JWT_SECRET).update('gym:hash-key:v1').digest();
export const sha = (v) => createHmac('sha256', HASH_KEY).update(String(v)).digest('hex');
export const safeEq = (a, b) => { const x = Buffer.from(sha(a)), y = Buffer.from(sha(b)); return timingSafeEqual(x, y); };
export const rand = () => randomBytes(32).toString('hex');
export const code6 = () => String(randomInt(0, 1e6)).padStart(6, '0');
