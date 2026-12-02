import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Opens a route (or every route of a controller) to requests without an
 * access token. AccessTokenGuard runs on every route, so a route without
 * this needs a signed-in user.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
