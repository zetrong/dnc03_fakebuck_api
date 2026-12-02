import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/app-config.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [AppConfigModule, AuthModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
