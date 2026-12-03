import { FileTypeValidator, ParseFilePipe } from '@nestjs/common';
import { validationException } from './validation-exception.factory.js';

export const IMAGE_MAX_SIZE_BYTES = 5 * 1024 * 1024;

const INVALID_TYPE_MESSAGE = 'Image must be a JPEG, PNG or WebP file';

/**
 * Requires an uploaded file whose content (magic bytes, not the extension or
 * the client's Content-Type) is JPEG, PNG or WebP. Errors come out as
 * VALIDATION_ERROR on `field`, like the Standard Schema validation pipe's.
 * The size limit belongs to multer (`limits.fileSize`), which answers 413.
 */
export function parseImageFilePipe(field: string) {
  return new ParseFilePipe({
    validators: [
      new FileTypeValidator({
        fileType: /^image\/(jpeg|png|webp)$/,
        // Replace the client's mimetype with the detected one.
        overrideMimeType: true,
        errorMessage: INVALID_TYPE_MESSAGE,
      }),
    ],
    // ParseFilePipe passes only a message: ours means a bad type, anything
    // else is its own "File is required".
    exceptionFactory: (error) =>
      validationException([
        error === INVALID_TYPE_MESSAGE
          ? { field, code: 'invalid_file_type', message: INVALID_TYPE_MESSAGE }
          : { field, code: 'required', message: 'Image is required' },
      ]),
  });
}
