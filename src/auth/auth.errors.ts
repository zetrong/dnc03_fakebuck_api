import { DomainError } from '../common/error/domain.error.js';

/** Same error whether the email has no account or the password is wrong. */
export class InvalidCredentialsError extends DomainError {
  readonly code = 'INVALID_CREDENTIALS';

  constructor() {
    super('Invalid email or password');
  }
}
