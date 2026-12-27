import { z } from 'zod';
const t = (n) => z.string().trim().max(n);
const url = z.string().trim().max(200).refine((v) => v === '' || v.startsWith('https://')); // blocks javascript: links
const digitCount = (v) => v.replace(/\D/g, '').length;
const phoneLike = (v) => /^\+?[\d\s()-]{6,20}$/.test(v) && digitCount(v) >= 8 && digitCount(v) <= 15; // letters and symbols are rejected, so tel: and WhatsApp links stay safe
const phone = z.string().trim().refine(phoneLike, 'Enter a valid phone number');
const phoneOptional = z.string().trim().refine((x) => x === '' || phoneLike(x), 'Enter a valid phone number or leave it empty');
const tm = z.string().regex(/^(\d{2}:\d{2})?$/);        // "06:00" or empty
// Single-value sections. The key is the name used in /api/settings/<key>.
export const settingSchemas = {
  brand: z.object({ name: t(60), tagline: t(120), motto: t(120).optional(), badges: t(120).optional() }).strict(),
  contact: z.object({ phone, whatsapp: phoneOptional, phone2: phoneOptional.optional(), phone3: phoneOptional.optional(), mapLink: z.union([z.literal(''), z.string().max(300).url().startsWith('https://')]).optional(), countryCode: z.string().trim().regex(/^(\d{1,4})?$/), address: t(160), lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).strict(),
  social: z.object({ facebook: url, instagram: url }).strict(),
  offer: z.object({ enabled: z.boolean(), text: t(140), ctaLabel: t(30) }).strict(),
  about: z.object({ heading: t(80), text: t(800) }).strict(),
  rating: z.object({ value: z.number().min(1).max(5), count: z.number().int().min(0).max(1000000) }).strict(),
  plansNote: t(160),
  schedule: z.array(z.object({ day: t(15), open: tm, close: tm, open2: tm.optional(), close2: tm.optional(), closed: z.boolean() }).strict()).max(7),
};
export const SETTING_KEYS = Object.keys(settingSchemas);
