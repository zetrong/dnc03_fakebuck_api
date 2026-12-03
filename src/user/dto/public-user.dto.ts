import type { User } from '../user.types.js';

/** What other signed-in users may see of someone. No email. */
export type PublicUserDto = {
  id: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
};

// Copies each field by name, so fields added to User later stay private
// until they are listed here.
export function toPublicUserDto(user: User): PublicUserDto {
  return {
    id: user.id,
    displayName: user.displayName,
    bio: user.bio,
    profileImageUrl: user.profileImageUrl,
    coverImageUrl: user.coverImageUrl,
    createdAt: user.createdAt,
  };
}
