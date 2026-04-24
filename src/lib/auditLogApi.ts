import apiClient from './apiClient';
import type { AuditLogListResponse } from 'src/types/auditLog';

export interface AuditLogListParams {
  page?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export async function getAuditLogs(params?: AuditLogListParams): Promise<AuditLogListResponse> {
  try {
    const response = await apiClient.get<AuditLogListResponse>('/audit-logs', {
      params: {
        page: params?.page ?? 1,
        search: params?.search ?? '',
        sort_by: params?.sort_by ?? '',
        sort_order: params?.sort_order ?? 'asc',
      },
    });
    return response.data;
  } catch (error) {
    console.error('❌ getAuditLogs - error:', error);
    throw error;
  }
}
