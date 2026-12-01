import {
  BadRequestException,
  type StandardSchemaValidationPipeOptions,
} from '@nestjs/common';

type Issues = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0];

export function validationExceptionFactory(issues: Issues) {
  return new BadRequestException({
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
      details: issues.map((issue) => ({
        field: (issue.path ?? [])
          .map((segment) =>
            typeof segment === 'object' ? String(segment.key) : String(segment),
          )
          .join('.'),
        // Standard Schema issues have no code, but Zod's issues carry one.
        code: (issue as { code?: string }).code ?? 'invalid',
        message: issue.message,
      })),
    },
  });
}
