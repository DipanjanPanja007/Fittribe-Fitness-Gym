import { z } from 'zod';
import { TRAINERS } from '../config/cloud.js';
const t = (n) => z.string().trim().max(n);
// id is optional: the server creates one when it is missing
const id = z.string().regex(/^[A-Za-z0-9_-]{1,30}$/).optional();
const trainerPhoto = new RegExp(`^${TRAINERS}/[A-Za-z0-9_-]{1,100}$`); // only files in our trainers folder
export const planItem = z.object({ id, name: t(40), price: t(20), per: t(20), perks: z.array(t(60)).max(8), popular: z.boolean().optional() }).strict();
export const trainerItem = z.object({ id, name: t(60), role: t(60), bio: t(300), photoId: z.string().regex(trainerPhoto).optional() }).strict();
export const timetableItem = z.object({ id, day: t(15), time: t(30), className: t(60), trainer: t(60).optional() }).strict();
export const facilityItem = z.object({ id, name: t(60), desc: t(160) }).strict();
export const faqItem = z.object({ id, q: t(160), a: t(600) }).strict();
const MAX_AHEAD = 400 * 24 * 60 * 60 * 1000; // an offer can end at most about 400 days from now
export const offerItem = z.object({
  id, title: t(60), badge: t(20), text: t(240), ctaLabel: t(30),
  expiresAt: z.string().datetime().refine((v) => Date.parse(v) < Date.now() + MAX_AHEAD, 'The end date is too far away'),
  showExpiry: z.boolean(), active: z.boolean(),
}).strict();
export const reviewItem = z.object({ id, name: t(60), meta: t(40), text: t(300) }).strict();
