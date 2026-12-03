import {
  BadRequestException,
  type StandardSchemaValidationPipeOptions,
} from '@nestjs/common';

type Issues = Parameters<
  NonNullable<StandardSchemaValidationPipeOptions['exceptionFactory']>
>[0];

export interface ValidationErrorDetail {
  field: string;
  code: string;
  message: string;
}

export function validationException(details: ValidationErrorDetail[]) {
  return new BadRequestException({
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Request validation failed',
      details,
    },
  });
}

export function validationExceptionFactory(issues: Issues) {
  return validationException(
    issues.map((issue) => ({
      field: (issue.path ?? [])
        .map((segment) =>
          typeof segment === 'object' ? String(segment.key) : String(segment),
        )
        .join('.'),
      // Standard Schema issues have no code, but Zod's issues carry one.
      code: (issue as { code?: string }).code ?? 'invalid',
      message: issue.message,
    })),
  );
}
