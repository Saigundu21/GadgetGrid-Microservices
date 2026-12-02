export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  username: string;
}

export interface AuthResponse {
  jwtToken: string;
  role: string;
  email: string;
  username: string;
}

export type UserRole = 'ADMIN' | 'USER';

export interface SessionUser extends AuthResponse {}
