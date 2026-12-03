import { Injectable, Logger } from '@nestjs/common';
import { type UploadApiResponse, v2 as cloudinary } from 'cloudinary';
import { AppConfigService } from '../config/app-config.service.js';
import { ImageUploadFailedError } from './image-storage.errors.js';
import {
  type ImageFile,
  ImageStorage,
  type StoredImage,
} from './image-storage.js';

@Injectable()
export class CloudinaryImageStorage extends ImageStorage {
  private readonly logger = new Logger(CloudinaryImageStorage.name);

  constructor(private readonly appConfig: AppConfigService) {
    super();
  }

  async upload(file: ImageFile, publicId: string): Promise<StoredImage> {
    try {
      const result = await this.uploadBuffer(file.buffer, publicId);
      return { url: result.secure_url };
    } catch (error) {
      // The filter doesn't log DomainErrors, so the cause is logged here.
      this.logger.error(
        `Upload of ${publicId} failed: ${error instanceof Error ? error.stack : JSON.stringify(error)}`,
      );
      throw new ImageUploadFailedError({ cause: error });
    }
  }

  private uploadBuffer(
    buffer: Buffer,
    publicId: string,
  ): Promise<UploadApiResponse> {
    const { cloudName, apiKey, apiSecret } = this.appConfig.cloudinary;

    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            // Credentials per call rather than the SDK's global config.
            cloud_name: cloudName,
            api_key: apiKey,
            api_secret: apiSecret,
            public_id: publicId,
            resource_type: 'image',
            overwrite: true,
            // Purge the CDN copy of the image being replaced.
            invalidate: true,
          },
          (error, response) => {
            if (response) {
              resolve(response);
            } else {
              // The SDK rejects with a plain object ({ message, http_code }).
              reject(
                error ??
                  new Error(
                    'Cloudinary returned neither a result nor an error',
                  ),
              );
            }
          },
        )
        .end(buffer);
    });
  }
}
