import { Injectable } from '@nestjs/common';
import { UserNotFoundError } from './user.errors.js';
import { UserRepository } from './user.repository.js';
import type { User, UserCredentials } from './user.types.js';

export type CreateUserInput = {
  email: string;
  passwordHash: string;
};

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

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
}
