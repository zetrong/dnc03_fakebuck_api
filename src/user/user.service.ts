import { Injectable } from '@nestjs/common';
import {
  type ImageFile,
  ImageStorage,
} from '../image-storage/image-storage.js';
import { UserNotFoundError } from './user.errors.js';
import { UserRepository } from './user.repository.js';
import type { User, UserCredentials } from './user.types.js';

export type CreateUserInput = {
  email: string;
  passwordHash: string;
};

/** Each user has one image of each kind; a new upload replaces the old one. */
function imagePublicId(userId: string, kind: 'profile' | 'cover'): string {
  return `fakebuck/users/${userId}/${kind}`;
}

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly imageStorage: ImageStorage,
  ) {}

  existsByEmail(email: string): Promise<boolean> {
    return this.userRepository.existsByEmail(email);
  }

  findById(id: string): Promise<User | null> {
    return this.userRepository.findById(id);
  }

  /**
   * Throws UserNotFoundError when no user has the id. The id must be a
   * UUID: Postgres rejects anything else on a uuid column.
   */
  async getById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new UserNotFoundError();
    }
    return user;
  }

  findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return this.userRepository.findCredentialsByEmail(email);
  }

  /** Throws EmailAlreadyRegisteredError when the email is taken. */
  create(input: CreateUserInput): Promise<User> {
    return this.userRepository.create(input);
  }

  /**
   * Uploads the image, replacing the user's current one, and saves its URL.
   * Throws ImageUploadFailedError when the upload fails; the saved URL is
   * then left unchanged.
   */
  async updateProfileImage(userId: string, file: ImageFile): Promise<User> {
    const { url } = await this.imageStorage.upload(
      file,
      imagePublicId(userId, 'profile'),
    );
    return this.userRepository.updateImages(userId, { profileImageUrl: url });
  }
}
