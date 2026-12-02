import { createHash, randomBytes } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  InvalidAccessTokenError,
  InvalidRefreshTokenError,
} from './auth.errors.js';
import { RefreshTokenRepository } from './refresh-token.repository.js';

/** How long an access token lives. login.md documents it as `expiresIn`. */
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

/** How long a refresh token lives: 15 days. */
export const REFRESH_TOKEN_TTL_SECONDS = 15 * 24 * 60 * 60;

/**
 * How long after a refresh token was rotated its reuse is still taken for
 * a race (two tabs refreshing at once) rather than theft: just a 401.
 */
export const REUSE_GRACE_PERIOD_SECONDS = 10;

/** What login answers with, inside `data`. */
export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
};

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly refreshTokenRepository: RefreshTokenRepository,
  ) {}

  /**
   * Signs an access token and stores a new refresh token for the user.
   * Only the refresh token's hash is stored; the token itself is returned
   * once, here.
   */
  async issue(userId: string): Promise<AuthTokens> {
    const refreshToken = randomBytes(32).toString('base64url');
    const accessToken = await this.signAccessToken(userId);

    await this.refreshTokenRepository.create({
      userId,
      tokenHash: this.hashRefreshToken(refreshToken),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000),
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  /**
   * Revokes the refresh token and issues a new pair for its user, so each
   * refresh token works once. Throws InvalidRefreshTokenError when the
   * token is unknown, expired or already revoked.
   *
   * A token that was already rotated and comes back after the grace period
   * was most likely stolen, so every refresh token of its user is revoked
   * too: whoever holds one, thief or user, has to log in again.
   */
  async rotate(refreshToken: string): Promise<AuthTokens> {
    const tokenHash = this.hashRefreshToken(refreshToken);
    const userId = await this.refreshTokenRepository.rotateIfActive(tokenHash);
    if (!userId) {
      await this.revokeAllIfReused(tokenHash);
      throw new InvalidRefreshTokenError();
    }
    return this.issue(userId);
  }

  /** Revokes the refresh token. Does nothing if it is already unusable. */
  async revoke(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.revokeIfActive(
      this.hashRefreshToken(refreshToken),
    );
  }

  /** A JWT whose `sub` is the user's id. */
  signAccessToken(userId: string): Promise<string> {
    return this.jwtService.signAsync(
      { sub: userId },
      { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
    );
  }

  /**
   * Returns the user id (`sub`) of a valid access token. Throws
   * InvalidAccessTokenError when it is malformed, badly signed or expired.
   * Does not check that the user still exists.
   */
  async verifyAccessToken(accessToken: string): Promise<string> {
    let payload: { sub?: unknown };
    try {
      // Pinned to the algorithm we sign with, so a token cannot pick its own.
      payload = await this.jwtService.verifyAsync(accessToken, {
        algorithms: ['HS256'],
      });
    } catch {
      throw new InvalidAccessTokenError();
    }

    if (typeof payload.sub !== 'string') {
      throw new InvalidAccessTokenError();
    }
    return payload.sub;
  }

  // Only a rotated token counts as reused (even once expired), since its
  // owner already holds its replacement. Unknown tokens, tokens revoked by
  // logout and tokens that merely expired are just a 401.
  private async revokeAllIfReused(tokenHash: string): Promise<void> {
    const token = await this.refreshTokenRepository.findRotated(tokenHash);
    if (!token) {
      return;
    }

    const secondsSinceRotation =
      (Date.now() - token.rotatedAt.getTime()) / 1000;
    if (secondsSinceRotation < REUSE_GRACE_PERIOD_SECONDS) {
      return;
    }

    await this.refreshTokenRepository.revokeAllForUser(token.userId);
    this.logger.warn(
      `Refresh token reused ${Math.round(secondsSinceRotation)}s after rotation; revoked all refresh tokens of user ${token.userId}`,
    );
  }

  // The token is 32 random bytes, so a fast unsalted hash is enough: there
  // is nothing to guess, and the same token always finds the same row.
  private hashRefreshToken(refreshToken: string): string {
    return createHash('sha256').update(refreshToken).digest('hex');
  }
}
