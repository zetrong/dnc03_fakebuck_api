import { z } from 'zod';

/** The body of both refresh and logout. */
export const refreshTokenSchema = z.object(
  {
    refreshToken: z
      .string('Refresh token is required')
      .min(1, 'Refresh token is required'),
  },
  'Request body is required',
);

export type RefreshTokenDto = z.infer<typeof refreshTokenSchema>;
