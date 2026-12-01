import { Injectable } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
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
    const passwordHash = await this.hashService.hash(password);
    return this.userRepository.create({ email, passwordHash });
  }
}
