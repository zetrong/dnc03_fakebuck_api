import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { type Register, registerSchema } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body({ schema: registerSchema }) body: Register) {
    return this.authService.register(body);
  }
}
