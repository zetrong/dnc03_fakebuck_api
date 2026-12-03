import { Injectable } from '@nestjs/common';
import { isUniqueConstraintError } from '../persistence/prisma.errors.js';
import { PrismaService } from '../persistence/prisma.service.js';
import { EmailAlreadyRegisteredError } from './user.errors.js';
import type {
  UpdateUserImagesData,
  User,
  UserCredentials,
} from './user.types.js';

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

  async existsByEmail(email: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    return user !== null;
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id }, select: userSelect });
  }

  findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true },
    });
  }

  async create(data: CreateUserData): Promise<User> {
    try {
      return await this.prisma.user.create({ data, select: userSelect });
    } catch (error) {
      // Email is the only unique column besides the generated id.
      if (isUniqueConstraintError(error)) {
        throw new EmailAlreadyRegisteredError();
      }
      throw error;
    }
  }

  updateImages(id: string, data: UpdateUserImagesData): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
      select: userSelect,
    });
  }
}
