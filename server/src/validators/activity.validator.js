import { z } from 'zod';
// Filters for the activity log page. Anything else in the address is rejected.
export const activityQuery = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
  by: z.string().trim().toLowerCase().max(120).regex(/^[a-z0-9@._+-]+$/).optional(), // an email, or "system" for automatic actions
  area: z.string().trim().max(60).regex(/^[A-Za-z0-9:_-]+$/).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
}).strict();
