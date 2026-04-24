import apiClient from './apiClient';
import type { TransactionListResponse } from 'src/types/transaction';

export interface TransactionListParams {
  page?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export async function getTransactions(params?: TransactionListParams): Promise<TransactionListResponse> {
  try {
    const response = await apiClient.get<TransactionListResponse>('/transactions', {
      params: {
        page: params?.page ?? 1,
        search: params?.search ?? '',
        sort_by: params?.sort_by ?? '',
        sort_order: params?.sort_order ?? 'asc',
      },
    });
    return response.data;
  } catch (error) {
    console.error('❌ getTransactions - error:', error);
    throw error;
  }
}
