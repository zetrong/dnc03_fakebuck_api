/** Every DomainError code. API clients rely on these, so don't rename them. */
export type DomainErrorCode =
  | 'EMAIL_ALREADY_REGISTERED'
  | 'INVALID_CREDENTIALS'
  | 'INVALID_REFRESH_TOKEN'
  | 'INVALID_ACCESS_TOKEN'
  | 'USER_NOT_FOUND'
  | 'IMAGE_UPLOAD_FAILED'
  | 'CANNOT_FRIEND_SELF'
  | 'FRIEND_REQUEST_NOT_FOUND'
  | 'FRIENDSHIP_NOT_FOUND'
  | 'FRIEND_REQUEST_ALREADY_EXISTS'
  | 'ALREADY_FRIENDS';

/**
 * A business rule was broken. Knows nothing about HTTP: the
 * AllExceptionsFilter maps each code to a status code.
 *
 * The message reaches API clients, so keep internal details out of it.
 */
export abstract class DomainError extends Error {
  abstract readonly code: DomainErrorCode;

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}
