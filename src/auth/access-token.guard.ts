import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { UserService } from '../user/user.service.js';
import type { User } from '../user/user.types.js';
import { InvalidAccessTokenError } from './auth.errors.js';
import { IS_PUBLIC_KEY } from './public.decorator.js';
import { TokenService } from './token.service.js';

/** A request that passed AccessTokenGuard: `user` is the signed-in user. */
export type AuthenticatedRequest = Request & { user: User };

// "Bearer <token>": the scheme is case-insensitive (RFC 9110 §11.1).
const BEARER = /^Bearer +(\S+)$/i;

/**
 * Runs on every route (registered as APP_GUARD in AppModule). Lets a
 * request through only with a valid access token in
 * `Authorization: Bearer <token>`, and puts its user on `request.user`.
 * Otherwise throws InvalidAccessTokenError (401). Routes marked @Public()
 * skip the check.
 *
 * The user is loaded on every request, so a deleted user is shut out at
 * once instead of when the token expires.
 */
@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokenService: TokenService,
    private readonly userService: UserService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // The handler's @Public() wins over the controller's.
    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: User }>();

    const accessToken = BEARER.exec(request.headers.authorization ?? '')?.[1];
    if (!accessToken) {
      throw new InvalidAccessTokenError();
    }

    const userId = await this.tokenService.verifyAccessToken(accessToken);
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new InvalidAccessTokenError();
    }

    request.user = user;
    return true;
  }
}
