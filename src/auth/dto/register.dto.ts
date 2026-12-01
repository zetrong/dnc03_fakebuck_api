import { z } from 'zod';

export const registerSchema = z.object(
  {
    email: z
      .string('Email is required')
      .trim()
      .toLowerCase()
      .max(254, 'Email must be at most 254 characters')
      .pipe(z.email('Invalid email address')),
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

export type RegisterDto =z.infer<typeof registerSchema>;
