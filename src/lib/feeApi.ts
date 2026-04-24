import axios from 'axios';
import apiClient from './apiClient';
import type {
  FeeConfig,
  FeeConfigListResponse,
  FeeConfigCreatePayload,
  HolidayRate,
  HolidayRateListResponse,
  HolidayRateCreatePayload,
  VehicleType,
} from 'src/types/fee';

export interface FeeConfigListParams {
  page?: number;
  search?: string;
  zone_id?: string;
  vehicle_type_id?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface HolidayRateListParams {
  page?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

// ===== FEE CONFIG APIs =====

export async function getFeeConfigs(params?: FeeConfigListParams): Promise<FeeConfigListResponse> {
  const response = await apiClient.get<FeeConfigListResponse>('/fee/configs', {
    params: {
      page: params?.page ?? 1,
      search: params?.search ?? '',
      zone_id: params?.zone_id ?? '',
      vehicle_type_id: params?.vehicle_type_id ?? '',
      sort_by: params?.sort_by ?? '',
      sort_order: params?.sort_order ?? 'asc',
    },
  });
  return response.data;
}

export async function createFeeConfig(payload: FeeConfigCreatePayload): Promise<FeeConfig> {
  try {
    console.log('🔵 createFeeConfig - payload:', payload);
    const response = await apiClient.post<{ success: boolean; meta: { code: string; message: string }; data: FeeConfig }>('/fee/configs', payload);
    console.log('✅ createFeeConfig - success:', response.data);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ createFeeConfig - error response:', error.response?.data);
      console.error('❌ createFeeConfig - error status:', error.response?.status);
      console.error('❌ createFeeConfig - error message:', error.message);
    } else {
      console.error('❌ createFeeConfig - error:', error);
    }
    throw error;
  }
}

export async function updateFeeConfig(id: string, payload: Partial<FeeConfigCreatePayload>): Promise<FeeConfig> {
  try {
    console.log('🔵 updateFeeConfig - id:', id, 'payload:', payload);
    const response = await apiClient.patch<{ success: boolean; meta: { code: string; message: string }; data: FeeConfig }>(`/fee/configs/${id}`, payload);
    console.log('✅ updateFeeConfig - success:', response.data);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ updateFeeConfig - error response:', error.response?.data);
      console.error('❌ updateFeeConfig - error status:', error.response?.status);
    } else {
      console.error('❌ updateFeeConfig - error:', error);
    }
    throw error;
  }
}

export async function deleteFeeConfig(id: string): Promise<void> {
  try {
    console.log('🔵 deleteFeeConfig - id:', id);
    await apiClient.delete(`/fee/configs/${id}`);
    console.log('✅ deleteFeeConfig - success');
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ deleteFeeConfig - error response:', error.response?.data);
    } else {
      console.error('❌ deleteFeeConfig - error:', error);
    }
    throw error;
  }
}

// ===== HOLIDAY RATE APIs =====

export async function getHolidayRates(params?: HolidayRateListParams): Promise<HolidayRateListResponse> {
  const response = await apiClient.get<HolidayRateListResponse>('/fee/holiday-rates', {
    params: {
      page: params?.page ?? 1,
      search: params?.search ?? '',
      sort_by: params?.sort_by ?? '',
      sort_order: params?.sort_order ?? 'asc',
    },
  });
  return response.data;
}

export async function createHolidayRate(payload: HolidayRateCreatePayload): Promise<HolidayRate> {
  try {
    console.log('🔵 createHolidayRate - payload:', payload);
    const response = await apiClient.post<{ success: boolean; meta: { code: string; message: string }; data: HolidayRate }>('/fee/holiday-rates', payload);
    console.log('✅ createHolidayRate - success:', response.data);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ createHolidayRate - error response:', error.response?.data);
      console.error('❌ createHolidayRate - error status:', error.response?.status);
      console.error('❌ createHolidayRate - error message:', error.message);
    } else {
      console.error('❌ createHolidayRate - error:', error);
    }
    throw error;
  }
}

export async function deleteHolidayRate(id: string): Promise<void> {
  try {
    console.log('🔵 deleteHolidayRate - id:', id);
    await apiClient.delete(`/fee/holiday-rates/${id}`);
    console.log('✅ deleteHolidayRate - success');
  } catch (error) {
    console.error('❌ deleteHolidayRate - error:', error);
    throw error;
  }
}

export async function updateHolidayRate(id: string, payload: HolidayRateCreatePayload): Promise<HolidayRate> {
  try {
    console.log('🔵 updateHolidayRate - id:', id, 'payload:', payload);
    const response = await apiClient.patch<{ success: boolean; meta: { code: string; message: string }; data: HolidayRate }>(`/fee/holiday-rates/${id}`, payload);
    console.log('✅ updateHolidayRate - success:', response.data);
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('❌ updateHolidayRate - error response:', error.response?.data);
      console.error('❌ updateHolidayRate - error status:', error.response?.status);
    } else {
      console.error('❌ updateHolidayRate - error:', error);
    }
    throw error;
  }
}

// ===== VEHICLE TYPE APIs =====

export async function getVehicleTypes(): Promise<VehicleType[]> {
  try {
    const response = await apiClient.get<{ success: boolean; meta: { code: string; message: string }; data: VehicleType[] }>('/vehicle-types');
    return response.data.data;
  } catch (error) {
    console.error('❌ getVehicleTypes - error:', error);
    throw error;
  }
}
