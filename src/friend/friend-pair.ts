/** The unique key of a friendships row: the two user ids, smaller first. */
export type FriendPair = {
  userLowId: string;
  userHighId: string;
};

/**
 * Orders two user ids into a FriendPair, the same for (a, b) and (b, a).
 * Both must be lowercase: comparing lowercase uuid strings gives the same
 * order as Postgres comparing uuids, which its CHECK relies on.
 */
export function toPair(a: string, b: string): FriendPair {
  return a < b
    ? { userLowId: a, userHighId: b }
    : { userLowId: b, userHighId: a };
}
