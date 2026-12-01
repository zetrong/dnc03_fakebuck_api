import { Injectable } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
import { EmailAlreadyRegisteredError } from './user.errors.js';
import { UserRepository } from './user.repository.js';
import type { User } from './user.types.js';

export type CreateUserInput = {
  email: string;
  password: string;
};

@Injectable()
export class UserService {
  constructor(
    private readonly hashService: HashService,
    private readonly userRepository: UserRepository,
  ) {}

  async create({ email, password }: CreateUserInput): Promise<User> {
    if (await this.userRepository.existsByEmail(email)) {
      throw new EmailAlreadyRegisteredError();
    }

    const passwordHash = await this.hashService.hash(password);
    return this.userRepository.create({ email, passwordHash });
  }
}
