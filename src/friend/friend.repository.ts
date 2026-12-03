import { Injectable } from '@nestjs/common';
import type { Prisma } from '../persistence/generated/prisma/client.js';
import { isUniqueConstraintError } from '../persistence/prisma.errors.js';
import { PrismaService } from '../persistence/prisma.service.js';
import type { FriendPair } from './friend-pair.js';
import type {
  FriendItem,
  FriendRequestItem,
  Friendship,
  UserSummary,
} from './friend.types.js';

const friendshipSelect = {
  id: true,
  userLowId: true,
  userHighId: true,
  requesterId: true,
  status: true,
  createdAt: true,
  acceptedAt: true,
} as const;

// Listed by name so a user's other columns never reach a list.
const userSummarySelect = {
  id: true,
  displayName: true,
  profileImageUrl: true,
} as const;

// A row with both users of the pair, for lists that show the other one.
const listSelect = {
  ...friendshipSelect,
  userLow: { select: userSummarySelect },
  userHigh: { select: userSummarySelect },
} as const;

type ListRow = Friendship & { userLow: UserSummary; userHigh: UserSummary };

// Newest first; the uuid v7 id breaks ties in the same millisecond.
const newestRequestFirst: Prisma.FriendshipOrderByWithRelationInput[] = [
  { createdAt: 'desc' },
  { id: 'desc' },
];

// The only place that knows Prisma for friendships: it selects columns
// explicitly and returns the types in friend.types.ts. Writes are single
// statements whose WHERE carries the rule, so two users acting at once
// can't both succeed.
@Injectable()
export class FriendRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByPair(pair: FriendPair): Promise<Friendship | null> {
    return this.prisma.friendship.findUnique({
      where: { userLowId_userHighId: pair },
      select: friendshipSelect,
    });
  }

  /** A new PENDING request, or null when the pair already has a row. */
  async createRequest(
    pair: FriendPair,
    requesterId: string,
  ): Promise<Friendship | null> {
    try {
      return await this.prisma.friendship.create({
        data: { ...pair, requesterId },
        select: friendshipSelect,
      });
    } catch (error) {
      // (userLowId, userHighId) is the only unique key besides the id.
      if (isUniqueConstraintError(error)) {
        return null;
      }
      throw error;
    }
  }

  /** Accepts the pair's PENDING request sent by requesterId, if any. */
  async acceptRequest(pair: FriendPair, requesterId: string): Promise<boolean> {
    const { count } = await this.prisma.friendship.updateMany({
      where: { ...pair, requesterId, status: 'PENDING' },
      data: { status: 'ACCEPTED', acceptedAt: new Date() },
    });
    return count > 0;
  }

  /** Deletes the pair's PENDING request sent by requesterId, if any. */
  async deleteRequest(pair: FriendPair, requesterId: string): Promise<boolean> {
    const { count } = await this.prisma.friendship.deleteMany({
      where: { ...pair, requesterId, status: 'PENDING' },
    });
    return count > 0;
  }

  /** Deletes the pair's row if they are friends (not a pending request). */
  async deleteFriendship(pair: FriendPair): Promise<boolean> {
    const { count } = await this.prisma.friendship.deleteMany({
      where: { ...pair, status: 'ACCEPTED' },
    });
    return count > 0;
  }

  /** PENDING requests others sent to userId, newest first. */
  async listIncomingRequests(userId: string): Promise<FriendRequestItem[]> {
    const rows = await this.prisma.friendship.findMany({
      where: {
        status: 'PENDING',
        OR: [{ userLowId: userId }, { userHighId: userId }],
        NOT: { requesterId: userId },
      },
      select: listSelect,
      orderBy: newestRequestFirst,
    });
    return rows.map((row) => toRequestItem(row, userId));
  }

  /** PENDING requests userId sent, newest first. */
  async listOutgoingRequests(userId: string): Promise<FriendRequestItem[]> {
    const rows = await this.prisma.friendship.findMany({
      // The CHECK keeps the requester in the pair, so no OR is needed.
      where: { status: 'PENDING', requesterId: userId },
      select: listSelect,
      orderBy: newestRequestFirst,
    });
    return rows.map((row) => toRequestItem(row, userId));
  }

  /** userId's friends, most recently accepted first. */
  async listFriends(userId: string): Promise<FriendItem[]> {
    const rows = await this.prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ userLowId: userId }, { userHighId: userId }],
      },
      select: listSelect,
      orderBy: [{ acceptedAt: 'desc' }, { id: 'desc' }],
    });
    return rows.map((row) => ({
      user: otherUser(row, userId),
      // Always set on ACCEPTED rows; createdAt only satisfies the type.
      friendsSince: row.acceptedAt ?? row.createdAt,
    }));
  }
}

function otherUser(row: ListRow, userId: string): UserSummary {
  return row.userLowId === userId ? row.userHigh : row.userLow;
}

function toRequestItem(row: ListRow, userId: string): FriendRequestItem {
  return { user: otherUser(row, userId), requestedAt: row.createdAt };
}
