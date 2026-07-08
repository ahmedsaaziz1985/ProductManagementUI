export interface AuthResponse {
  userId: string;
  email: string;
  token: string;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
}

export interface StoredAuthUser {
  userId: string;
  email: string;
  expiresAt: string;
}
