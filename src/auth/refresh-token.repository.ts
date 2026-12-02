import { Injectable } from '@nestjs/common';
import { PrismaService } from '../persistence/prisma.service.js';

export type CreateRefreshTokenData = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

@Injectable()
export class RefreshTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateRefreshTokenData): Promise<void> {
    await this.prisma.refreshToken.create({ data, select: { id: true } });
  }

  /**
   * Revokes the token with this hash if it is neither revoked nor expired,
   * and returns its user's id. Returns null otherwise. Of two requests
   * racing with the same token, only one gets the id.
   */
  async revokeIfActive(tokenHash: string): Promise<string | null> {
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
      data: { revokedAt: now },
    });
    return count === 1 ? token.userId : null;
  }
}
