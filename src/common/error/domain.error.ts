/**
 * A business rule was broken. Knows nothing about HTTP: the
 * AllExceptionsFilter maps each code to a status code.
 *
 * The message reaches API clients, so keep internal details out of it.
 */
export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
