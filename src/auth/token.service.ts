import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

/** How long an access token lives. login.md documents it as `expiresIn`. */
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  /** A JWT whose `sub` is the user's id. */
  signAccessToken(userId: string): Promise<string> {
    return this.jwtService.signAsync(
      { sub: userId },
      { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
    );
  }
}
