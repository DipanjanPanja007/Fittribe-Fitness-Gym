import { z } from 'zod';
export const email = z.string().trim().toLowerCase().email().max(120);
export const password = z.string().min(10).max(100);
export const code = z.string().length(6);
