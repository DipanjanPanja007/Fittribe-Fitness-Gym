import { z } from 'zod';
import { email, password, code } from './common.validator.js';
const door = z.enum(['admin', 'staff']).optional(); // which login the person chose on the screen
export const loginBody = z.object({ email, password: z.string().max(100), as: door }).strict();
export const googleBody = z.object({ credential: z.string().max(4000), as: door }).strict();
export const forgotBody = z.object({ email }).strict();
export const verifyCodeBody = z.object({ email, code }).strict();
export const resetBody = z.object({ token: z.string().length(64), password }).strict();
export const setPasswordBody = z.object({ token: z.string().length(64), password }).strict();
