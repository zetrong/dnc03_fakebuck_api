import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { User } from '../user/user.types.js';
import type { AuthenticatedRequest } from './access-token.guard.js';

/**
 * The signed-in user, as loaded by AccessTokenGuard. Only use it on routes
 * behind that guard: elsewhere `request.user` is not set.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): User =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
