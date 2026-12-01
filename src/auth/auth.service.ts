import { Injectable, NotImplementedException } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import type { User } from '../user/user.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  register({ email, password }: RegisterDto): Promise<User> {
    return this.userService.create({ email, password });
  }

  // TODO: verify the password and issue the access and refresh tokens.
  async login(_body: LoginDto): Promise<never> {
    throw new NotImplementedException('Login is not implemented yet');
  }
}
