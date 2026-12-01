import { Injectable } from '@nestjs/common';
import { PrismaService } from '../persistence/prisma.service.js';
import type { User } from './user.types.js';

export type CreateUserData = {
  email: string;
  passwordHash: string;
};

// Columns that make up a User. Listing them, rather than omitting
// passwordHash, keeps columns added later from leaking out by default.
const userSelect = {
  id: true,
  email: true,
  displayName: true,
  bio: true,
  profileImageUrl: true,
  coverImageUrl: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateUserData): Promise<User> {
    return this.prisma.user.create({ data, select: userSelect });
  }
}
