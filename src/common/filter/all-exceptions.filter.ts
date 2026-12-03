import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { DomainError, type DomainErrorCode } from '../error/domain.error.js';

type ErrorBody = {
  error: { code: string; message: string; details?: unknown[] };
};

// The HTTP status of each DomainError code. Every code must be listed,
// so adding one to DomainErrorCode fails to compile until it is here.
const domainErrorStatuses: Record<DomainErrorCode, HttpStatus> = {
  EMAIL_ALREADY_REGISTERED: HttpStatus.CONFLICT,
  INVALID_CREDENTIALS: HttpStatus.UNAUTHORIZED,
  INVALID_REFRESH_TOKEN: HttpStatus.UNAUTHORIZED,
  INVALID_ACCESS_TOKEN: HttpStatus.UNAUTHORIZED,
  USER_NOT_FOUND: HttpStatus.NOT_FOUND,
  IMAGE_UPLOAD_FAILED: HttpStatus.BAD_GATEWAY,
  CANNOT_FRIEND_SELF: HttpStatus.BAD_REQUEST,
  FRIEND_REQUEST_NOT_FOUND: HttpStatus.NOT_FOUND,
  FRIENDSHIP_NOT_FOUND: HttpStatus.NOT_FOUND,
  FRIEND_REQUEST_ALREADY_EXISTS: HttpStatus.CONFLICT,
  ALREADY_FRIENDS: HttpStatus.CONFLICT,
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const { httpAdapter } = this.httpAdapterHost;
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : exception instanceof DomainError
          ? domainErrorStatuses[exception.code]
          : HttpStatus.INTERNAL_SERVER_ERROR;

    httpAdapter.reply(
      host.switchToHttp().getResponse(),
      this.toBody(exception, status),
      status,
    );
  }

  private toBody(exception: unknown, status: number): ErrorBody {
    if (exception instanceof DomainError) {
      return { error: { code: exception.code, message: exception.message } };
    }

    // Unknown errors and 500s may carry internal details: log them and
    // answer with a generic message.
    if (
      !(exception instanceof HttpException) ||
      status === HttpStatus.INTERNAL_SERVER_ERROR
    ) {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
      return {
        error: { code: 'INTERNAL_ERROR', message: 'Internal server error' },
      };
    }

    // Express body-parser rejects malformed JSON with a SyntaxError,
    // which Nest wraps in a BadRequestException.
    if (exception.cause instanceof SyntaxError) {
      return {
        error: {
          code: 'INVALID_JSON',
          message: 'Request body is not valid JSON',
        },
      };
    }

    // Already in our format, e.g. from validationExceptionFactory.
    const response = exception.getResponse();
    if (isErrorBody(response)) {
      return response;
    }

    return {
      error: {
        code: HttpStatus[status as HttpStatus] ?? 'HTTP_ERROR',
        message: exception.message,
      },
    };
  }
}

function isErrorBody(value: unknown): value is ErrorBody {
  if (typeof value !== 'object' || value === null || !('error' in value)) {
    return false;
  }
  const { error } = value;
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string' &&
    'message' in error &&
    typeof error.message === 'string'
  );
}
