import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AccessTokenGuard } from './auth/access-token.guard.js';
import { AppConfigModule } from './config/app-config.module.js';
import { AuthModule } from './auth/auth.module.js';
import { FriendModule } from './friend/friend.module.js';

@Module({
  imports: [AppConfigModule, AuthModule, FriendModule],
  controllers: [],
  providers: [
    // Global guards run in this order. Every route needs an access token
    // unless it is marked @Public().
    { provide: APP_GUARD, useExisting: AccessTokenGuard },
  ],
})
export class AppModule {}
