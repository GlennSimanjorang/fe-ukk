import apiClient from './apiClient';
import type { LoginPayload, LoginResponse } from '../types/auth';

export async function login(
  identifier: string,
  password: string
): Promise<{ token: string; user: LoginResponse['data']['user'] }> {
  const payload: LoginPayload = { identifier, password };
  const response = await apiClient.post<LoginResponse>('/auth/login', payload);
  return {
    token: response.data.data.token,
    user: response.data.data.user,
  };
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  is_active: boolean;
  role: {
    id: string;
    name: string;
    description: string;
  };
  created_at: string;
  updated_at: string;
}

export interface MeResponse {
  success: boolean;
  meta: {
    code: string;
    message: string;
  };
  data: UserProfile;
}

export async function getMe(): Promise<UserProfile> {
  try {
    const response = await apiClient.get<MeResponse>('/auth/me');
    return response.data.data;
  } catch (error) {
    console.error('❌ getMe - error:', error);
    throw error;
  }
}

export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
}

export async function changePassword(payload: ChangePasswordPayload): Promise<void> {
  try {
    await apiClient.patch('/auth/change-password', payload);
  } catch (error) {
    console.error('❌ changePassword - error:', error);
    throw error;
  }
}
