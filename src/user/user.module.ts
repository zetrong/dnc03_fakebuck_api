import { Module } from '@nestjs/common';
import { ImageStorageModule } from '../image-storage/image-storage.module.js';
import { PersistenceModule } from '../persistence/persistence.module.js';
import { UserController } from './user.controller.js';
import { UserRepository } from './user.repository.js';
import { UserService } from './user.service.js';

@Module({
  imports: [PersistenceModule, ImageStorageModule],
  controllers: [UserController],
  providers: [UserService, UserRepository],
  exports: [UserService],
})
export class UserModule {}
