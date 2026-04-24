import type { LoginPayload, LoginResponse, User } from 'src/types/auth';
import apiClient from './apiClient';

const USER_TOKEN_KEY = 'token';

export interface LoginOptions {
  rememberDevice?: boolean;
}

function persistToken(token: string, rememberDevice: boolean): void {
  if (rememberDevice) {
    localStorage.setItem(USER_TOKEN_KEY, token);
    sessionStorage.removeItem(USER_TOKEN_KEY);
    return;
  }

  sessionStorage.setItem(USER_TOKEN_KEY, token);
  localStorage.removeItem(USER_TOKEN_KEY);
}

export function getStoredToken(): string | null {
  const persistentToken = localStorage.getItem(USER_TOKEN_KEY);
  if (persistentToken) {
    return persistentToken;
  }

  return sessionStorage.getItem(USER_TOKEN_KEY);
}

export function clearStoredToken(): void {
  localStorage.removeItem(USER_TOKEN_KEY);
  sessionStorage.removeItem(USER_TOKEN_KEY);
}

/**
 * Authenticate the user with email and password.
 *
 * @returns The authenticated user object, role, and token.
 */
export async function login(
  payload: LoginPayload,
  options: LoginOptions = {}
): Promise<{
  user: User;
  token: string;
}> {
  const response = await apiClient.post<LoginResponse>('/auth/login', payload);

  const { data } = response;
  const rememberDevice = options.rememberDevice ?? false;

  // Store token in localStorage (remembered) or sessionStorage (current session only)
  persistToken(data.data.token, rememberDevice);

  // Add token to axios headers for future requests
  apiClient.defaults.headers.common['Authorization'] = `Bearer ${data.data.token}`;

  return {
    user: data.data.user,
    token: data.data.token,
  };
}

/**
 * End the current session.
 *
 * Clears token from browser storage and removes it from request headers.
 */
export async function logout(): Promise<void> {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    // Clear token from browser storage and headers
    clearStoredToken();
    delete apiClient.defaults.headers.common['Authorization'];
  }
}

/**
 * Fetch the currently authenticated user (session check).
 *
 * Attempts to verify the user is still authenticated.
 */
export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get<{
    success: boolean;
    meta: { code: string; message: string };
    data: User;
  }>('/auth/me');

  return response.data.data;
}

/**
 * Initialize token from browser storage on app load.
 */
export function initializeToken(): void {
  const token = getStoredToken();
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
}
