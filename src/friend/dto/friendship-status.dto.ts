import type { FriendshipStatus } from '../friend.types.js';

/** How the signed-in user relates to userId, from the signed-in side. */
export type FriendshipStatusDto = {
  userId: string;
  status: FriendshipStatus;
};

export function toFriendshipStatusDto(
  userId: string,
  status: FriendshipStatus,
): FriendshipStatusDto {
  return { userId, status };
}
