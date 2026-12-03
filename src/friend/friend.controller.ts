import { Controller } from '@nestjs/common';
import { FriendService } from './friend.service.js';

@Controller('friends')
export class FriendController {
  constructor(private readonly friendService: FriendService) {}
}
