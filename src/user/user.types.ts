export type User = {
  id: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/** Image URLs to set. A field left out keeps its current value. */
export type UpdateUserImagesData = {
  profileImageUrl?: string;
  coverImageUrl?: string;
};

/** What login needs to check a password. Never send it to clients. */
export type UserCredentials = {
  id: string;
  passwordHash: string;
};
