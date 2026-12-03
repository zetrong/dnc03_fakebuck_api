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

type ImageKind = 'profile' | 'cover';

/** Each user has one image of each kind; a new upload replaces the old one. */
function imagePublicId(userId: string, kind: ImageKind): string {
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

  /** See updateImage. */
  updateProfileImage(userId: string, file: ImageFile): Promise<User> {
    return this.updateImage(userId, 'profile', file);
  }

  /** See updateImage. */
  updateCoverImage(userId: string, file: ImageFile): Promise<User> {
    return this.updateImage(userId, 'cover', file);
  }

  /**
   * Uploads the image, replacing the user's current one of that kind, and
   * saves its URL. Throws ImageUploadFailedError when the upload fails; the
   * saved URL is then left unchanged.
   */
  private async updateImage(
    userId: string,
    kind: ImageKind,
    file: ImageFile,
  ): Promise<User> {
    const { url } = await this.imageStorage.upload(
      file,
      imagePublicId(userId, kind),
    );
    return this.userRepository.updateImages(
      userId,
      kind === 'profile' ? { profileImageUrl: url } : { coverImageUrl: url },
    );
  }
}
