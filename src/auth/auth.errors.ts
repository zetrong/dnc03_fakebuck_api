import { DomainError } from '../common/error/domain.error.js';

/** Same error whether the email has no account or the password is wrong. */
export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';

  constructor() {
    super('Invalid email or password');
  }
}

/** Same error whether the refresh token is unknown, expired or revoked. */
export class InvalidRefreshTokenError extends DomainError {
  readonly code = 'INVALID_REFRESH_TOKEN';

  constructor() {
    super('Invalid or expired refresh token');
  }
}
