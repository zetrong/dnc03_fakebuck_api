import { Injectable, NotImplementedException } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
import { EmailAlreadyRegisteredError } from '../user/user.errors.js';
import { UserService } from '../user/user.service.js';
import type { User } from '../user/user.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly hashService: HashService,
    private readonly userService: UserService,
  ) {}

  async register({ email, password }: RegisterDto): Promise<User> {
    // Checked first so a taken email skips the slow hash. UserService.create
    // still guards against two requests racing past this check.
    if (await this.userService.existsByEmail(email)) {
      throw new EmailAlreadyRegisteredError();
    }

    const passwordHash = await this.hashService.hash(password);
    return this.userService.create({ email, passwordHash });
  }

  // TODO: verify the password and issue the access and refresh tokens.
  async login(_body: LoginDto): Promise<never> {
    throw new NotImplementedException('Login is not implemented yet');
  }
}
