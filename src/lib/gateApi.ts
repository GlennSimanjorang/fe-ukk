import apiClient from './apiClient';
import type { Gate, GateCreatePayload } from 'src/types/gate';

export interface GateListResponse {
  success: boolean;
  meta: { code: string; message: string };
  data: Gate[];
  pagination?: { page: number; per_page: number; total: number };
}

export interface GateListParams {
  page?: number;
  search?: string;
  zone_id?: string;
  gate_type?: 'entry' | 'exit' | '';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

// READ - List gates
export async function getGates(params?: GateListParams): Promise<GateListResponse> {
  if (!params?.zone_id) {
    throw new Error('zone_id is required');
  }

  const response = await apiClient.get<GateListResponse>(`/zones/${params.zone_id}/gates`, {
    params: {
      page: params?.page ?? 1,
      search: params?.search ?? '',
      gate_type: params?.gate_type ?? '',
      sort_by: params?.sort_by ?? '',
      sort_order: params?.sort_order ?? 'asc',
    },
  });
  return response.data;
}

// READ - Single gate
export async function getGate(zoneId: string, id: string): Promise<Gate> {
  const response = await apiClient.get<{ success: boolean; meta: { code: string; message: string }; data: Gate }>(`/zones/${zoneId}/gates/${id}`);
  return response.data.data;
}

// CREATE
export async function createGate(payload: GateCreatePayload): Promise<Gate> {
  console.log('🔵 createGate - payload:', payload);
  console.log('🔵 createGate - zoneId:', payload.zone_id);
  
  try {
    const response = await apiClient.post<{ success: boolean; meta: { code: string; message: string }; data: Gate }>(`/zones/${payload.zone_id}/gates`, payload);
    console.log('✅ createGate - success:', response.data);
    return response.data.data;
  } catch (error) {
    console.error('❌ createGate - full error:', error);
    console.error('❌ createGate - error response:', (error as any).response?.data);
    throw error;
  }
}

// UPDATE
export async function updateGate(zoneId: string, id: string, payload: Partial<GateCreatePayload>): Promise<Gate> {
  const response = await apiClient.patch<{ success: boolean; meta: { code: string; message: string }; data: Gate }>(`/zones/${zoneId}/gates/${id}`, payload);
  return response.data.data;
}

// DELETE
export async function deleteGate(zoneId: string, id: string): Promise<void> {
  await apiClient.delete(`/zones/${zoneId}/gates/${id}`);
}

// CUSTOM - Toggle gate status (for entry gates only)
export async function toggleGateStatus(zoneId: string, id: string, is_active: boolean): Promise<Gate> {
  const response = await apiClient.patch<{ success: boolean; meta: { code: string; message: string }; data: Gate }>(`/zones/${zoneId}/gates/${id}`, { is_active });
  return response.data.data;
}
