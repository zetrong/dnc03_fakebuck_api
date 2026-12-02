import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import type { User } from '../user/user.types.js';
import { AccessTokenGuard } from './access-token.guard.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './current-user.decorator.js';
import { type LoginDto, loginSchema } from './dto/login.dto.js';
import {
  type RefreshTokenDto,
  refreshTokenSchema,
} from './dto/refresh-token.dto.js';
import { type RegisterDto, registerSchema } from './dto/register.dto.js';
import type { AuthTokens } from './token.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body({ schema: registerSchema }) body: RegisterDto,
  ): Promise<{ data: User }> {
    const user = await this.authService.register(body);
    return { data: user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body({ schema: loginSchema }) body: LoginDto,
  ): Promise<{ data: AuthTokens }> {
    const tokens = await this.authService.login(body);
    return { data: tokens };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body({ schema: refreshTokenSchema }) body: RefreshTokenDto,
  ): Promise<{ data: AuthTokens }> {
    const tokens = await this.authService.refresh(body);
    return { data: tokens };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(
    @Body({ schema: refreshTokenSchema }) body: RefreshTokenDto,
  ): Promise<void> {
    return this.authService.logout(body);
  }

  @Get('me')
  @UseGuards(AccessTokenGuard)
  // Personal data: keep browsers and proxies from caching it.
  @Header('Cache-Control', 'no-store')
  me(@CurrentUser() user: User): { data: User } {
    // AccessTokenGuard already loaded the user for this request.
    return { data: user };
  }
}
