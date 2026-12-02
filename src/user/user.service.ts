import { Injectable } from '@nestjs/common';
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

  findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
    return this.userRepository.findCredentialsByEmail(email);
  }

  /** Throws EmailAlreadyRegisteredError when the email is taken. */
  create(input: CreateUserInput): Promise<User> {
    return this.userRepository.create(input);
  }
}
