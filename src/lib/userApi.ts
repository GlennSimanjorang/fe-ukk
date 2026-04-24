import axios from 'axios';
import apiClient from './apiClient';
import type {
  User,
  UserListResponse,
  RoleListResponse,
  UserCreatePayload,
  UserUpdatePayload,
  UserResponse,
} from 'src/types/user';

export interface UserListParams {
  page?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

// ===== USER APIs =====

export async function getUsers(params?: UserListParams): Promise<UserListResponse> {
  try {
    const response = await apiClient.get<UserListResponse>('/auth/users/', {
      params: {
        page: params?.page ?? 1,
        search: params?.search ?? '',
        sort_by: params?.sort_by ?? '',
        sort_order: params?.sort_order ?? 'asc',
      },
    });
    return response.data;
  } catch (error) {
    console.error('❌ getUsers - error:', error);
    throw error;
  }
}

export async function createUser(payload: UserCreatePayload): Promise<User> {
  try {
    console.log('🔵 createUser - payload:', payload);
    const response = await apiClient.post<UserResponse>('/auth/users/', payload);
    console.log('✅ createUser - success:', response.data);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ createUser - error response:', error.response?.data);
      console.error('❌ createUser - error status:', error.response?.status);
    } else {
      console.error('❌ createUser - error:', error);
    }
    throw error;
  }
}

export async function updateUser(id: string, payload: UserUpdatePayload): Promise<User> {
  try {
    console.log('🔵 updateUser - id:', id, 'payload:', payload);
    const response = await apiClient.put<UserResponse>(`/auth/users/${id}`, payload);
    console.log('✅ updateUser - success:', response.data);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ updateUser - error response:', error.response?.data);
      console.error('❌ updateUser - error status:', error.response?.status);
    } else {
      console.error('❌ updateUser - error:', error);
    }
    throw error;
  }
}

export async function deleteUser(id: string): Promise<void> {
  try {
    console.log('🔵 deleteUser - id:', id);
    await apiClient.delete(`/auth/users/${id}`);
    console.log('✅ deleteUser - success');
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ deleteUser - error response:', error.response?.data);
    } else {
      console.error('❌ deleteUser - error:', error);
    }
    throw error;
  }
}

// ===== ROLE APIs =====

export async function getRoles(): Promise<RoleListResponse> {
  try {
    const response = await apiClient.get<RoleListResponse>('/auth/roles');
    return response.data;
  } catch (error) {
    console.error('❌ getRoles - error:', error);
    throw error;
  }
}
