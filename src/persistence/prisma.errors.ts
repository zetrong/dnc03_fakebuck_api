import { Prisma } from './generated/prisma/client.js';

const UNIQUE_CONSTRAINT_VIOLATION = 'P2002';

/** The query broke a unique constraint (Prisma error P2002). */
export function isUniqueConstraintError(
  error: unknown,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === UNIQUE_CONSTRAINT_VIOLATION
  );
}
