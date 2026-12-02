import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { User } from '../user/user.types.js';
import type { AuthenticatedRequest } from './access-token.guard.js';

/**
 * The signed-in user, as loaded by AccessTokenGuard. Don't use it on
 * @Public() routes: the guard skips them, so `request.user` is not set.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): User =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
