export interface UserRegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  expires_in: number;
}
