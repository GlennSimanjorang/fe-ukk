import apiClient from './apiClient';
import type {
  ZoneListResponse,
  ZoneListParams,
  Zone,
  ZoneCreatePayload,
  ZoneUpdatePayload,
} from 'src/types/zone';

export async function getZones(params?: ZoneListParams): Promise<ZoneListResponse> {
  const response = await apiClient.get<ZoneListResponse>('/zones', {
    params: {
      page: params?.page ?? 1,
      search: params?.search ?? '',
      active: params?.active ?? true,
      sort_by: params?.sort_by ?? '',
      sort_order: params?.sort_order ?? '',
    },
  });

  return response.data;
}

export async function createZone(payload: ZoneCreatePayload): Promise<Zone> {
  const response = await apiClient.post<{ success: boolean; meta: { code: string; message: string }; data: Zone }>('/zones', payload);

  return response.data.data;
}

export async function updateZone(
  id: string,
  payload: ZoneUpdatePayload
): Promise<Zone> {
  const response = await apiClient.patch<{ success: boolean; meta: { code: string; message: string }; data: Zone }>(`/zones/${id}`, payload);

  return response.data.data;
}

export async function deleteZone(id: string): Promise<void> {
  await apiClient.delete(`/zones/${id}`);
}

export async function toggleZoneStatus(
  id: string,
  is_active: boolean
): Promise<Zone> {
  const response = await apiClient.patch<{ success: boolean; meta: { code: string; message: string }; data: Zone }>(`/zones/${id}`, { is_active });

  return response.data.data;
}
