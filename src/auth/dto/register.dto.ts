import { z } from 'zod';
import { emailSchema } from './email.schema.js';

export const registerSchema = z.object(
  {
    email: emailSchema,
    password: z
      .string('Password is required')
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be at most 72 characters')
      .regex(
        /^[A-Za-z0-9*_!]*$/,
        'Password may only contain A-Z, a-z, 0-9, *, _ and !',
      ),
  },
  'Request body is required',
);

export type RegisterDto = z.infer<typeof registerSchema>;
