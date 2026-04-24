import apiClient from './apiClient';
import type { ReportResponse, ReportQueryParams } from 'src/types/report';

export async function fetchReport(params?: ReportQueryParams): Promise<ReportResponse> {
  const response = await apiClient.get<ReportResponse>('/report/', { params });
  return response.data;
}
