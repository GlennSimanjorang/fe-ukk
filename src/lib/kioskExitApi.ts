/**
 * Kiosk Exit Flow - API Client Functions
 */

import apiClient from './apiClient';
import type {
  CashierNotifyResponse,
  CashierStatusResponse,
  ExitFlowPayment,
  ExitFlowTransaction,
  LookupTransactionResponse,
  PaymentPollResponse,
  QrisInitiationResponse,
  RecordExitResponse,
  TransactionPaymentResponse,
} from 'src/types/kiosk-exit';

function mapTransaction(transaction: LookupTransactionResponse['data']): ExitFlowTransaction {
  return {
    id: transaction.id,
    transaction_code: transaction.transaction_code,
    entry_at: transaction.entry_at,
    exit_at: transaction.exit_at ?? null,
    calculated_fee: transaction.calculated_fee ?? null,
    status: transaction.status,
    zone_id: transaction.zone_id,
    entry_gate_id: transaction.entry_gate_id,
    exit_gate_id: transaction.exit_gate_id ?? null,
    vehicle_type_id: transaction.vehicle_type_id,
    entry_photo_url: transaction.entry_photo_url ?? null,
  };
}

function mapPayment(
  payment:
    | TransactionPaymentResponse['data']
    | QrisInitiationResponse['data']
    | PaymentPollResponse['data']
): ExitFlowPayment {
  const paymentId = 'payment_id' in payment ? payment.payment_id : undefined;

  return {
    id: payment.id ?? paymentId ?? '',
    transaction_id: payment.transaction_id,
    status: payment.status,
    amount: payment.amount ?? 0,
    currency: payment.currency ?? 'IDR',
    qris_image_url: payment.qris_image_url ?? null,
    qris_expires_at: payment.qris_expires_at ?? null,
  };
}

export async function identifyTransactionByCode(code: string): Promise<ExitFlowTransaction> {
  const response = await apiClient.get<LookupTransactionResponse>(
    `/gate/transactions/code/${encodeURIComponent(code)}`
  );
  return mapTransaction(response.data.data);
}

export async function submitExitRecording(
  transactionId: string,
  exitGateId: string,
  photo?: Blob,
  vehicleTypeId?: string
): Promise<ExitFlowTransaction> {
  const formData = new FormData();
  formData.append('exit_gate_id', exitGateId);
  formData.append('exit_method', 'qr');

  if (photo) {
    formData.append('photo', photo, 'exit-photo.jpg');
  }

  if (vehicleTypeId) {
    formData.append('vehicle_type_id', vehicleTypeId);
  }

  const response = await apiClient.post<RecordExitResponse>(
    `/gate/transactions/${transactionId}/exit`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return mapTransaction(response.data.data);
}

export async function getTransactionPayment(transactionId: string): Promise<ExitFlowPayment | null> {
  try {
    const response = await apiClient.get<TransactionPaymentResponse>(
      `/gate/payments/transaction/${transactionId}`
    );
    return mapPayment(response.data.data);
  } catch (error) {
    console.warn('No existing payment session found:', error);
    return null;
  }
}

export async function initiateQrisPayment(transactionId: string): Promise<ExitFlowPayment> {
  const response = await apiClient.post<QrisInitiationResponse>('/gate/payments/qris', {
    transaction_id: transactionId,
  });
  return mapPayment(response.data.data);
}

export async function pollPaymentStatus(paymentId: string): Promise<ExitFlowPayment> {
  const response = await apiClient.get<PaymentPollResponse>(`/gate/payments/${paymentId}/poll`);
  return mapPayment(response.data.data);
}

export async function getCashierStatus(): Promise<'online' | 'offline' | 'unknown'> {
  try {
    const response = await apiClient.get<CashierStatusResponse>('/gate/payments/cashier/status');
    const payload = response.data.data;
    if (payload.status) {
      return payload.status;
    }
    if (typeof payload.online === 'boolean') {
      return payload.online ? 'online' : 'offline';
    }
    return 'unknown';
  } catch (error) {
    console.warn('Failed to fetch cashier status:', error);
    return 'unknown';
  }
}

export async function notifyCashier(transactionId: string): Promise<{ notified: boolean; token: string | null }> {
  const response = await apiClient.post<CashierNotifyResponse>('/gate/payments/cashier/notify', {
    transaction_id: transactionId,
  });

  return {
    notified: response.data.data.notified ?? true,
    token: response.data.data.token ?? null,
  };
}

export function createCashierEventSource(transactionId: string, token?: string | null): EventSource {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
  const query = token ? `?token=${encodeURIComponent(token)}` : '';
  return new EventSource(`${baseUrl}/api/v1/gate/payments/cashier/listen/${transactionId}${query}`);
}
