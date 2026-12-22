export type UserProfile = {
  id: number;
  username: string;
  email: string;
};

export type UserUpdateRequest = {
  username?: string;
  email?: string;
};
