import { z } from 'zod';
import { emailSchema } from './email.schema.js';

export const loginSchema = z.object(
  {
    email: emailSchema,
    // Not checked against the register rules, so passwords set under
    // older rules still work. A password breaking them just fails to match.
    password: z.string('Password is required').min(1, 'Password is required'),
  },
  'Request body is required',
);

export type LoginDto = z.infer<typeof loginSchema>;
