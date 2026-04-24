import axios from 'axios';
import apiClient from 'src/lib/apiClient';
import type { PairingRequest, PairingStatus, PairingConfirmPayload, PairingConfirmResponse } from 'src/types/pairing';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

// Axios instance WITHOUT auth header untuk requestPairing
const publicPairingClient = axios.create({
  baseURL: `${API_BASE_URL ?? ''}/api/v1`,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Response interceptor untuk public client
publicPairingClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isAxiosError(error) || !error.response) {
      console.error('[publicPairingClient] Network error:', error);
      return Promise.reject(new Error('Network error — please check your connection.'));
    }

    const { status, data } = error.response as {
      status: number;
      data: { message?: string } | undefined;
    };

    const message = data?.message ?? `Request failed with status ${status}`;
    return Promise.reject(new Error(message));
  }
);

export async function requestPairing(): Promise<PairingRequest> {
  try {
    const response = await publicPairingClient.post<{ data: PairingRequest }>('/gate/pairing/request');
    return response.data.data;
  } catch (error) {
    console.error('❌ requestPairing - error:', error);
    throw error;
  }
}

export async function getPairingStatus(code: string): Promise<PairingStatus> {
  try {
    const response = await apiClient.get<{ data: PairingStatus }>(`/gate/pairing/${code}`);
    return response.data.data;
  } catch (error) {
    console.error('❌ getPairingStatus - error:', error);
    throw error;
  }
}

export async function confirmPairing(code: string, payload: PairingConfirmPayload): Promise<PairingConfirmResponse> {
  try {
    const response = await apiClient.post<{ data: PairingConfirmResponse }>(`/gate/pairing/${code}/confirm`, payload);
    return response.data.data;
  } catch (error) {
    console.error('❌ confirmPairing - error:', error);
    throw error;
  }
}
