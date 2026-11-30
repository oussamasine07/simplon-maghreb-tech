import type { User } from '../types';
import { apiRequest } from './client';

export interface AuthResponse {
  token: string;
  user: User;
}

export const authKeys = {
  me: ['auth', 'me'] as const,
};

export function login(email: string, password: string): Promise<AuthResponse> {
  return apiRequest('/auth/login', { method: 'POST', body: { email, password } });
}

export async function fetchMe(): Promise<User> {
  const { user } = await apiRequest<{ user: User }>('/auth/me');
  return user;
}

export function logout(): Promise<void> {
  return apiRequest('/auth/logout', { method: 'POST' });
}
