import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import type { User } from '../user/user.types.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  register({ email, password }: RegisterDto): Promise<User> {
    return this.userService.create({ email, password });
  }
}
