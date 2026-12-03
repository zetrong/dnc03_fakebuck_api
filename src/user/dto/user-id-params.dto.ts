import { z } from 'zod';

// An object rather than a bare z.uuid(), so validation errors name the
// field "id".
export const userIdParamsSchema = z.object({
  id: z.uuid('User id must be a UUID'),
});

export type UserIdParamsDto = z.infer<typeof userIdParamsSchema>;
