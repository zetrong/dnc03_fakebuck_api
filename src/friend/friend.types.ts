import type { User } from '../user/user.types.js';

/** How I relate to another user, seen from my side. */
export type FriendshipStatus =
  'NONE' | 'OUTGOING_REQUEST' | 'INCOMING_REQUEST' | 'FRIENDS';

/**
 * A row of the friendships table: one per pair of users, whoever asked,
 * with the smaller id as userLowId.
 */
export type Friendship = {
  id: string;
  userLowId: string;
  userHighId: string;
  requesterId: string;
  status: 'PENDING' | 'ACCEPTED';
  createdAt: Date;
  acceptedAt: Date | null;
};

/** The other user in a list item: enough to show a name and a picture. */
export type UserSummary = Pick<User, 'id' | 'displayName' | 'profileImageUrl'>;

/** A pending request; user is the other side of it. */
export type FriendRequestItem = {
  user: UserSummary;
  requestedAt: Date;
};

export type FriendItem = {
  user: UserSummary;
  friendsSince: Date;
};
