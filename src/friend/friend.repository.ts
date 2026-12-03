import { Injectable } from '@nestjs/common';
import { PrismaService } from '../persistence/prisma.service.js';

// The only place that knows Prisma for friendships: it selects columns
// explicitly and returns the types in friend.types.ts.
@Injectable()
export class FriendRepository {
  constructor(private readonly prisma: PrismaService) {}
}
