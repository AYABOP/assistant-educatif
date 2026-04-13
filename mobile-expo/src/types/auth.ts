import type { User } from './user';

export interface AuthSession {
  id: number;
  session_uuid: string;
  is_active: boolean;
  created_at: string;
  last_used_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
  session: AuthSession;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  password: string;
  preferred_language?: string;
}
