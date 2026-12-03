import type { User } from '../user.types.js';

/** What users see of their own account. */
export type UserDto = {
  id: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
};

// Copies each field by name, so fields added to User later stay private
// until they are listed here.
export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    bio: user.bio,
    profileImageUrl: user.profileImageUrl,
    coverImageUrl: user.coverImageUrl,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
