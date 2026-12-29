import { z } from 'zod';
export const email = z.string().trim().toLowerCase().email().max(120);
// Every new password: 5 to 100 characters (the two password screens use the same minimum)
export const password = z.string().min(5).max(100);
export const code = z.string().length(6);
