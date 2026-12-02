import { StandardSchemaValidationPipe } from '@nestjs/common';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/filter/all-exceptions.filter.js';
import { validationExceptionFactory } from './common/pipe/validation-exception.factory.js';
import { AppConfigService } from './config/app-config.service.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      exceptionFactory: validationExceptionFactory,
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter(app.get(HttpAdapterHost)));
  // On SIGTERM/SIGINT, run onModuleDestroy hooks such as PrismaService's
  // $disconnect before the process exits.
  app.enableShutdownHooks();
  const appConfigService = app.get(AppConfigService);
  await app.listen(appConfigService.port);
}
await bootstrap();
