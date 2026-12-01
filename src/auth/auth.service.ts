import { Injectable, NotImplementedException } from '@nestjs/common';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  register(_body: RegisterDto) {
    // TODO: hash the password, create the user (map duplicate email to 409)
    // and return it without passwordHash.
    throw new NotImplementedException('Register is not implemented yet');
  }
}
