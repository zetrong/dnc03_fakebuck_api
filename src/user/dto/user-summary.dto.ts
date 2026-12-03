import type { User } from '../user.types.js';

/** Just enough of a user to show in a list: name and picture. No email. */
export type UserSummaryDto = {
  id: string;
  displayName: string | null;
  profileImageUrl: string | null;
};

// Copies each field by name, so fields added to User later stay private
// until they are listed here.
export function toUserSummaryDto(
  user: Pick<User, 'id' | 'displayName' | 'profileImageUrl'>,
): UserSummaryDto {
  return {
    id: user.id,
    displayName: user.displayName,
    profileImageUrl: user.profileImageUrl,
  };
}
