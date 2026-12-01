import { Injectable, NotImplementedException } from '@nestjs/common';
import type { Register } from './auth.schemas.js';

@Injectable()
export class AuthService {
  register(_body: Register) {
    // TODO: hash the password, create the user (map duplicate email to 409)
    // and return it without passwordHash.
    throw new NotImplementedException('Register is not implemented yet');
  }
}
