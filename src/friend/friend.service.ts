import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service.js';
import { toPair } from './friend-pair.js';
import {
  AlreadyFriendsError,
  CannotFriendSelfError,
  FriendRequestAlreadyExistsError,
  FriendRequestNotFoundError,
  FriendshipNotFoundError,
} from './friend.errors.js';
import { FriendRepository } from './friend.repository.js';
import type {
  FriendItem,
  FriendRequestItem,
  Friendship,
  FriendshipStatus,
} from './friend.types.js';

// Every friendship rule lives here: not yourself, the other user exists,
// and the status seen from the signed-in user's side. meId is the
// signed-in user; otherId the user in the URL. Both are lowercase ids.
@Injectable()
export class FriendService {
  constructor(
    private readonly friendRepository: FriendRepository,
    private readonly userService: UserService,
  ) {}

  /**
   * Throws CannotFriendSelfError, UserNotFoundError,
   * AlreadyFriendsError, or FriendRequestAlreadyExistsError (also when
   * otherId has already asked meId).
   */
  async sendRequest(meId: string, otherId: string): Promise<FriendshipStatus> {
    assertNotSelf(meId, otherId);
    await this.userService.getById(otherId);

    const pair = toPair(meId, otherId);
    if (await this.friendRepository.createRequest(pair, meId)) {
      return 'OUTGOING_REQUEST';
    }

    // The pair already has a row; tell which kind. null means it was
    // deleted in between, which is still a request that existed.
    const existing = await this.friendRepository.findByPair(pair);
    if (existing?.status === 'ACCEPTED') {
      throw new AlreadyFriendsError();
    }
    throw new FriendRequestAlreadyExistsError();
  }

  /** Throws CannotFriendSelfError or UserNotFoundError. */
  async getStatus(meId: string, otherId: string): Promise<FriendshipStatus> {
    assertNotSelf(meId, otherId);
    await this.userService.getById(otherId);

    const friendship = await this.friendRepository.findByPair(
      toPair(meId, otherId),
    );
    return statusFrom(friendship, meId);
  }

  /** Withdraws meId's request to otherId. Throws FriendRequestNotFoundError. */
  async cancelRequest(meId: string, otherId: string): Promise<void> {
    assertNotSelf(meId, otherId);
    const deleted = await this.friendRepository.deleteRequest(
      toPair(meId, otherId),
      meId,
    );
    if (!deleted) {
      throw new FriendRequestNotFoundError();
    }
  }

  /** Accepts otherId's request to meId. Throws FriendRequestNotFoundError. */
  async acceptRequest(
    meId: string,
    otherId: string,
  ): Promise<FriendshipStatus> {
    assertNotSelf(meId, otherId);
    const accepted = await this.friendRepository.acceptRequest(
      toPair(meId, otherId),
      otherId,
    );
    if (!accepted) {
      throw new FriendRequestNotFoundError();
    }
    return 'FRIENDS';
  }

  /** Turns down otherId's request to meId. Throws FriendRequestNotFoundError. */
  async rejectRequest(meId: string, otherId: string): Promise<void> {
    assertNotSelf(meId, otherId);
    const deleted = await this.friendRepository.deleteRequest(
      toPair(meId, otherId),
      otherId,
    );
    if (!deleted) {
      throw new FriendRequestNotFoundError();
    }
  }

  /** Throws FriendshipNotFoundError unless they are friends. */
  async unfriend(meId: string, otherId: string): Promise<void> {
    assertNotSelf(meId, otherId);
    const deleted = await this.friendRepository.deleteFriendship(
      toPair(meId, otherId),
    );
    if (!deleted) {
      throw new FriendshipNotFoundError();
    }
  }

  listIncomingRequests(meId: string): Promise<FriendRequestItem[]> {
    return this.friendRepository.listIncomingRequests(meId);
  }

  listOutgoingRequests(meId: string): Promise<FriendRequestItem[]> {
    return this.friendRepository.listOutgoingRequests(meId);
  }

  /** Anyone's friends, yours included. Throws UserNotFoundError. */
  async listFriends(userId: string): Promise<FriendItem[]> {
    await this.userService.getById(userId);
    return this.friendRepository.listFriends(userId);
  }
}

function assertNotSelf(meId: string, otherId: string): void {
  if (meId === otherId) {
    throw new CannotFriendSelfError();
  }
}

function statusFrom(
  friendship: Friendship | null,
  meId: string,
): FriendshipStatus {
  if (!friendship) {
    return 'NONE';
  }
  if (friendship.status === 'ACCEPTED') {
    return 'FRIENDS';
  }
  return friendship.requesterId === meId
    ? 'OUTGOING_REQUEST'
    : 'INCOMING_REQUEST';
}
