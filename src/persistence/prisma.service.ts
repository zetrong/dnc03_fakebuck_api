import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { AppConfigService } from '../config/app-config.service.js';
import { PrismaClient } from './generated/prisma/client.js';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(appConfigService: AppConfigService) {
    const adapter = new PrismaPg({
      connectionString: appConfigService.database.url,
      // The adapter sends dates as UTC with no offset and reads timestamptz
      // as if it were UTC, so the session must be UTC whatever the server's
      // default is. Otherwise every stored time is off by the server's offset.
      options: '-c TimeZone=UTC',
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
