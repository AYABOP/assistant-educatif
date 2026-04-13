import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from '../../types';
import { apiRequest } from './client';

export const authService = {
  login(payload: LoginPayload) {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  register(payload: RegisterPayload) {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  me(token: string) {
    return apiRequest<User>('/auth/me', { token });
  },
};
