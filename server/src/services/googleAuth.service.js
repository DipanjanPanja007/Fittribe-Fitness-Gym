import { createPublicKey } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
// Verifies a "Sign in with Google" ID token using Google's public keys. No extra packages needed.
const CERTS = 'https://www.googleapis.com/oauth2/v3/certs';
let cache = { keys: new Map(), until: 0, at: 0 };
async function keyFor(kid) {
  const stale = Date.now() > cache.until;
  const unknown = !cache.keys.has(kid) && Date.now() - cache.at > 60_000; // refetch at most once a minute
  if (stale || unknown) {
    const r = await fetch(CERTS);
    if (!r.ok) throw new Error('Could not load Google keys');
    const { keys } = await r.json();
    const maxAge = Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') || '')?.[1]) || 3600;
    cache = { keys: new Map(keys.map((k) => [k.kid, createPublicKey({ key: k, format: 'jwk' })])), until: Date.now() + maxAge * 1000, at: Date.now() };
  }
  return cache.keys.get(kid);
}
export async function verifyGoogleToken(idToken) {
  const kid = jwt.decode(idToken, { complete: true })?.header?.kid;
  const key = kid && (await keyFor(kid));
  if (!key) throw new Error('Unknown Google signing key');
  // checks signature, expiry, our client ID (audience) and Google as the issuer
  return jwt.verify(idToken, key, { algorithms: ['RS256'], audience: env.GOOGLE_CLIENT_ID, issuer: ['https://accounts.google.com', 'accounts.google.com'] });
}
