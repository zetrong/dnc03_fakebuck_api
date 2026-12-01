import { Injectable } from '@nestjs/common';
import { UserRepository } from './user.repository.js';
import type { User } from './user.types.js';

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

  /** Throws EmailAlreadyRegisteredError when the email is taken. */
  create(input: CreateUserInput): Promise<User> {
    return this.userRepository.create(input);
  }
}
