import {
  toUserSummaryDto,
  type UserSummaryDto,
} from '../../user/dto/user-summary.dto.js';
import type { FriendItem } from '../friend.types.js';

export type FriendItemDto = {
  user: UserSummaryDto;
  friendsSince: Date;
};

export function toFriendItemDto(item: FriendItem): FriendItemDto {
  return {
    user: toUserSummaryDto(item.user),
    friendsSince: item.friendsSince,
  };
}
