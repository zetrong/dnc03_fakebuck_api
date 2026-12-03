import { z } from 'zod';

// The other user of a /friends/... route. An object rather than a bare
// z.uuid(), so validation errors name the field "userId". Lowercased so
// it orders and compares like the ids from the database (see toPair).
export const friendUserIdParamsSchema = z.object({
  userId: z.uuid('User id must be a UUID').transform((id) => id.toLowerCase()),
});

export type FriendUserIdParamsDto = z.output<typeof friendUserIdParamsSchema>;
