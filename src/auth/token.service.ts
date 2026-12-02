import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InvalidRefreshTokenError } from './auth.errors.js';
import { RefreshTokenRepository } from './refresh-token.repository.js';

/** How long an access token lives. login.md documents it as `expiresIn`. */
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

/** How long a refresh token lives: 15 days. */
export const REFRESH_TOKEN_TTL_SECONDS = 15 * 24 * 60 * 60;

/** What login answers with, inside `data`. */
export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
};

@Injectable()
export class TokenService {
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
   */
  async rotate(refreshToken: string): Promise<AuthTokens> {
    const userId = await this.refreshTokenRepository.revokeIfActive(
      this.hashRefreshToken(refreshToken),
    );
    if (!userId) {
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

  // The token is 32 random bytes, so a fast unsalted hash is enough: there
  // is nothing to guess, and the same token always finds the same row.
  private hashRefreshToken(refreshToken: string): string {
    return createHash('sha256').update(refreshToken).digest('hex');
  }
}
