import { Module } from '@nestjs/common';
import { PersistenceModule } from '../persistence/persistence.module.js';
import { UserService } from './user.service.js';
import { UserRepository } from './user.repository.js';

@Module({
  imports: [PersistenceModule],
  providers: [UserService, UserRepository],
  exports: [UserService],
})
export class UserModule {}
