import type { User } from '../types';
import { apiRequest } from './client';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterResponse {
  user: User;
}

export interface LoginResponse {
  token: string;
  user: User;
}

/**
 * Auth API endpoints for user registration and login.
 */
export const authApi = {
  register(payload: RegisterPayload): Promise<RegisterResponse> {
    return apiRequest<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: payload,
      token: null,
    });
  },

  login(payload: LoginPayload): Promise<LoginResponse> {
    return apiRequest<LoginResponse>('/auth/login', {
      method: 'POST',
      body: payload,
      token: null,
    });
  },
};
