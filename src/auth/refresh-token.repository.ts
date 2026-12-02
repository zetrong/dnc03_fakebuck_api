import { Injectable } from '@nestjs/common';
import { PrismaService } from '../persistence/prisma.service.js';

export type CreateRefreshTokenData = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

/** A token that was spent on a refresh: when, and whose it was. */
export type RotatedRefreshToken = {
  userId: string;
  rotatedAt: Date;
};

@Injectable()
export class RefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateRefreshTokenData): Promise<void> {
    await this.prisma.refreshToken.create({ data, select: { id: true } });
  }

  /**
   * Spends the token with this hash on a refresh (revokes it and marks it
   * rotated) if it is neither revoked nor expired, and returns its user's
   * id. Returns null otherwise. Of two requests racing with the same token,
   * only one gets the id.
   */
  rotateIfActive(tokenHash: string): Promise<string | null> {
    return this.revokeIfActiveWith(tokenHash, { rotated: true });
  }

  /**
   * Revokes the token with this hash (logout) if it is neither revoked nor
   * expired, and returns its user's id. Returns null otherwise.
   */
  revokeIfActive(tokenHash: string): Promise<string | null> {
    return this.revokeIfActiveWith(tokenHash, { rotated: false });
  }

  /** The token with this hash if it was spent on a refresh, else null. */
  async findRotated(tokenHash: string): Promise<RotatedRefreshToken | null> {
    const token = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      select: { userId: true, rotatedAt: true },
    });
    if (!token?.rotatedAt) {
      return null;
    }
    return { userId: token.userId, rotatedAt: token.rotatedAt };
  }

  /** Revokes every token of the user that is not revoked yet. */
  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async revokeIfActiveWith(
    tokenHash: string,
    { rotated }: { rotated: boolean },
  ): Promise<string | null> {
    const token = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      select: { userId: true },
    });
    if (!token) {
      return null;
    }

    // The conditions sit in the UPDATE itself, so only one request can
    // move revokedAt from null.
    const now = new Date();
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: now } },
      data: { revokedAt: now, ...(rotated && { rotatedAt: now }) },
    });
    return count === 1 ? token.userId : null;
  }
}
