import apiClient from './apiClient';
import type {
  KendaraanChartData,
  PendapatanChartData,
  ChartQueryParams,
  KendaraanJamChartData,
  KendaraanJamChartQueryParams,
} from 'src/types/chart';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export async function fetchKendaraanChart(params: ChartQueryParams): Promise<KendaraanChartData> {
  const response = await apiClient.get<ApiResponse<KendaraanChartData>>('/report/chart/kendaraan', { params });
  return response.data.data;
}

export async function fetchPendapatanChart(params: ChartQueryParams): Promise<PendapatanChartData> {
  const response = await apiClient.get<ApiResponse<PendapatanChartData>>('/report/chart/pendapatan', { params });
  return response.data.data;
}

export async function fetchKendaraanJamChart(
  params?: KendaraanJamChartQueryParams
): Promise<KendaraanJamChartData> {
  const response = await apiClient.get<ApiResponse<KendaraanJamChartData>>(
    '/report/chart/jam-kendaraan',
    { params }
  );
  return response.data.data;
}
