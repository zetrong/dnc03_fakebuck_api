import { DomainError } from '../common/error/domain.error.js';

export class CannotFriendSelfError extends DomainError {
  readonly code = 'CANNOT_FRIEND_SELF';

  constructor() {
    super('The other user cannot be yourself');
  }
}

export class FriendRequestNotFoundError extends DomainError {
  readonly code = 'FRIEND_REQUEST_NOT_FOUND';

  constructor() {
    super('Friend request not found');
  }
}

export class FriendshipNotFoundError extends DomainError {
  readonly code = 'FRIENDSHIP_NOT_FOUND';

  constructor() {
    super('You are not friends with this user');
  }
}

export class FriendRequestAlreadyExistsError extends DomainError {
  readonly code = 'FRIEND_REQUEST_ALREADY_EXISTS';

  constructor() {
    super('A friend request between you already exists');
  }
}

export class AlreadyFriendsError extends DomainError {
  readonly code = 'ALREADY_FRIENDS';

  constructor() {
    super('You are already friends with this user');
  }
}
