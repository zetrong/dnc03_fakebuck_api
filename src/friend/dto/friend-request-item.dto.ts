import {
  toUserSummaryDto,
  type UserSummaryDto,
} from '../../user/dto/user-summary.dto.js';
import type { FriendRequestItem } from '../friend.types.js';

/** A pending request; user is the other side of it. */
export type FriendRequestItemDto = {
  user: UserSummaryDto;
  requestedAt: Date;
};

export function toFriendRequestItemDto(
  item: FriendRequestItem,
): FriendRequestItemDto {
  return {
    user: toUserSummaryDto(item.user),
    requestedAt: item.requestedAt,
  };
}
