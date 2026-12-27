import { z } from 'zod';
import { email, code } from './common.validator.js';
const role = z.enum(['admin', 'staff']);
export const inviteBody = z.object({ email, role }).strict();
export const verifyBody = z.object({ email, code }).strict();
export const updateBody = z.object({ role: role.optional(), status: z.enum(['active', 'disabled']).optional() }).strict();
