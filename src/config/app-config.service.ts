import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from './env.schema.js';

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService<Env, true>) {}

  get port() {
    return this.configService.get('PORT', { infer: true });
  }

  get database() {
    return {
      url: this.configService.get('DATABASE_URL', { infer: true }),
    };
  }

  get jwt() {
    return {
      secret: this.configService.get('JWT_SECRET', { infer: true }),
    };
  }

  get cloudinary() {
    return {
      cloudName: this.configService.get('CLOUDINARY_CLOUD_NAME', {
        infer: true,
      }),
      apiKey: this.configService.get('CLOUDINARY_API_KEY', { infer: true }),
      apiSecret: this.configService.get('CLOUDINARY_API_SECRET', {
        infer: true,
      }),
    };
  }
}
