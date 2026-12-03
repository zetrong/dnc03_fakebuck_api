import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { type UserDto, toUserDto } from '../user/dto/user.dto.js';
import type { User } from '../user/user.types.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './current-user.decorator.js';
import { type LoginDto, loginSchema } from './dto/login.dto.js';
import {
  type RefreshTokenDto,
  refreshTokenSchema,
} from './dto/refresh-token.dto.js';
import { type RegisterDto, registerSchema } from './dto/register.dto.js';
import { Public } from './public.decorator.js';
import type { AuthTokens } from './token.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  async register(
    @Body({ schema: registerSchema }) body: RegisterDto,
  ): Promise<{ data: UserDto }> {
    const user = await this.authService.register(body);
    return { data: toUserDto(user) };
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body({ schema: loginSchema }) body: LoginDto,
  ): Promise<{ data: AuthTokens }> {
    const tokens = await this.authService.login(body);
    return { data: tokens };
  }

  // The access token has usually expired by now; the refresh token in the
  // body is what proves who is asking.
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body({ schema: refreshTokenSchema }) body: RefreshTokenDto,
  ): Promise<{ data: AuthTokens }> {
    const tokens = await this.authService.refresh(body);
    return { data: tokens };
  }

  // Public so a client whose access token expired can still log out.
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(
    @Body({ schema: refreshTokenSchema }) body: RefreshTokenDto,
  ): Promise<void> {
    return this.authService.logout(body);
  }

  @Get('me')
  // Personal data: keep browsers and proxies from caching it.
  @Header('Cache-Control', 'no-store')
  me(@CurrentUser() user: User): { data: UserDto } {
    // AccessTokenGuard already loaded the user for this request.
    return { data: toUserDto(user) };
  }
}
