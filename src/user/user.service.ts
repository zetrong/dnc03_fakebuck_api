import { Injectable } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
import { EmailAlreadyRegisteredError } from './user.errors.js';
import { UserRepository } from './user.repository.js';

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

  async create({ email, password }: CreateUserInput) {
    // Checked first so a taken email skips the slow hash. The repository
    // still guards against two requests racing past this check.
    if (await this.userRepository.existsByEmail(email)) {
      throw new EmailAlreadyRegisteredError();
    }

    const passwordHash = await this.hashService.hash(password);
    return this.userRepository.create({ email, passwordHash });
  }
}
