import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { HashService } from '../hash/hash.service.js';
import { EmailAlreadyRegisteredError } from '../user/user.errors.js';
import { UserService } from '../user/user.service.js';
import type { User } from '../user/user.types.js';
import { InvalidCredentialsError } from './auth.errors.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RefreshTokenDto } from './dto/refresh-token.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { type AuthTokens, TokenService } from './token.service.js';

@Injectable()
export class AuthService {
  // A hash of a random password. Login verifies against it when the email
  // has no account, so that answer takes as long as a wrong password.
  private readonly dummyPasswordHash: Promise<string>;

  constructor(
    private readonly hashService: HashService,
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
  ) {
    this.dummyPasswordHash = this.hashService.hash(randomUUID());
  }

  async register({ email, password }: RegisterDto): Promise<User> {
    // Checked first so a taken email skips the slow hash. UserService.create
    // still guards against two requests racing past this check.
    if (await this.userService.existsByEmail(email)) {
      throw new EmailAlreadyRegisteredError();
    }

    const passwordHash = await this.hashService.hash(password);
    return this.userService.create({ email, passwordHash });
  }

  async login({ email, password }: LoginDto): Promise<AuthTokens> {
    const userId = await this.verifyCredentials(email, password);
    return this.tokenService.issue(userId);
  }

  refresh({ refreshToken }: RefreshTokenDto): Promise<AuthTokens> {
    return this.tokenService.rotate(refreshToken);
  }

  logout({ refreshToken }: RefreshTokenDto): Promise<void> {
    return this.tokenService.revoke(refreshToken);
  }

  /**
   * Returns the id of the user with this email and password, or throws
   * InvalidCredentialsError, in the same time whether or not the email
   * has an account.
   */
  private async verifyCredentials(
    email: string,
    password: string,
  ): Promise<string> {
    const credentials = await this.userService.findCredentialsByEmail(email);
    const passwordHash =
      credentials?.passwordHash ?? (await this.dummyPasswordHash);
    const isPasswordValid = await this.hashService.verify(
      passwordHash,
      password,
    );

    // credentials is checked too: matching the dummy hash is no login.
    if (!credentials || !isPasswordValid) {
      throw new InvalidCredentialsError();
    }
    return credentials.id;
  }
}
