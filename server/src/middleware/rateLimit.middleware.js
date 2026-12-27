import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
// Behind the website's forwarder all requests come from Cloudflare, so count by the visitor address it passes on
// (trusted only when the shared secret matches).
const visitor = (req) => (env.PROXY_SECRET && req.get('x-proxy-secret') === env.PROXY_SECRET && req.get('x-visitor-ip')) || req.ip;
const base = { keyGenerator: visitor, windowMs: 15 * 60e3, standardHeaders: true, legacyHeaders: false };
export const globalLimiter = rateLimit({ ...base, limit: 300 });
export const uploadLimiter = rateLimit({ ...base, limit: 40 });  // signed Cloudinary uploads (stops one account from flooding storage)
export const publishLimiter = rateLimit({ ...base, limit: 20 }); // "Publish now"
export const strictLimiter = rateLimit({ ...base, limit: 15 }); // login, codes, password changes
