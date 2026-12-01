import { z } from 'zod';

/**
 * An email address, trimmed and lowercased before it is checked, so
 * `Somchai@Example.com` and `somchai@example.com` are the same email.
 */
export const emailSchema = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .max(254, 'Email must be at most 254 characters')
  .pipe(z.email('Invalid email address'));
