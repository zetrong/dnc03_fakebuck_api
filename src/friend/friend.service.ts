import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { FriendRepository } from './friend.repository.js';

// Every friendship rule lives here: not yourself, the other user exists,
// and the status seen from the signed-in user's side.
@Injectable()
export class FriendService {
  constructor(
    private readonly friendRepository: FriendRepository,
    private readonly userService: UserService,
  ) {}
}
