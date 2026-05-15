export interface AuthRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  role: string;
}

export interface AuthResponse {
  message: string;
  token: string | null;
}

export interface AppUser {
  username: string;
  role: string;
}
