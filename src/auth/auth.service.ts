import { ConflictException, Injectable } from '@nestjs/common';
import { EmailAlreadyRegisteredError } from '../user/user.errors.js';
import { UserService } from '../user/user.service.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  async register({ email, password }: RegisterDto) {
    try {
      return await this.userService.create({ email, password });
    } catch (error) {
      if (error instanceof EmailAlreadyRegisteredError) {
        throw new ConflictException({
          error: {
            code: 'EMAIL_ALREADY_REGISTERED',
            message: 'Email already registered',
          },
        });
      }
      throw error;
    }
  }
}
