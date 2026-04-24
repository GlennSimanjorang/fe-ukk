import apiClient from './apiClient';
import type { Transaction } from 'src/types/transaction';
import type {
  CashPaymentPayload,
  CashPaymentResponse,
  CashierDonePayload,
  CashierNotifyPayload,
  CashierNotifyResponse,
  CashierPendingRequest,
  CashierPendingResponse,
  CashierPaymentRequest,
  CashierStatusResponse,
  CashierSseMessage,
} from 'src/types/paymentCashier';

interface RecordLike {
  [key: string]: unknown;
}

function isRecordLike(value: unknown): value is RecordLike {
  return typeof value === 'object' && value !== null;
}

function extractData(value: unknown): unknown {
  if (isRecordLike(value) && 'data' in value) {
    return value.data;
  }

  return value;
}

function getString(value: RecordLike, key: string): string | null {
  return typeof value[key] === 'string' ? (value[key] as string) : null;
}

function getNumber(value: RecordLike, key: string): number | null {
  return typeof value[key] === 'number' ? (value[key] as number) : null;
}

function normalizeCashierStatus(value: unknown): 'online' | 'offline' | 'unknown' {
  const data = extractData(value);

  if (!isRecordLike(data)) {
    return 'unknown';
  }

  if (data.status === 'online' || data.status === 'offline' || data.status === 'unknown') {
    return data.status;
  }

  if (typeof data.online === 'boolean') {
    return data.online ? 'online' : 'offline';
  }

  return 'unknown';
}

function normalizeCashierNotify(value: unknown): { notified: boolean; token: string | null } {
  const data = extractData(value);

  if (!isRecordLike(data)) {
    return { notified: true, token: null };
  }

  return {
    notified: typeof data.notified === 'boolean' ? data.notified : true,
    token: typeof data.token === 'string' ? data.token : null,
  };
}

export function normalizePaymentRequest(value: unknown): CashierPaymentRequest | null {
  const data = extractData(value);

  if (!isRecordLike(data)) {
    return null;
  }

  const transactionId =
    getString(data, 'transaction_id') ??
    getString(data, 'transactionId') ??
    getString(data, 'tx_id') ??
    '';

  if (!transactionId) {
    return null;
  }

  return {
    transaction_id: transactionId,
    amount: getNumber(data, 'amount') ?? 0,
    currency: getString(data, 'currency') ?? 'IDR',
    requested_at: getString(data, 'requested_at') ?? getString(data, 'created_at'),
    token: getString(data, 'token'),
  };
}

function normalizePendingRequests(value: unknown): CashierPendingRequest[] {
  const data = extractData(value);

  if (Array.isArray(data)) {
    return data.map((item) => normalizePendingRequest(item)).filter((item): item is CashierPendingRequest => item !== null);
  }

  if (!isRecordLike(data)) {
    return [];
  }

  const items = Array.isArray(data.items)
    ? data.items
    : Array.isArray(data.data)
      ? data.data
      : [];

  return items.map((item) => normalizePendingRequest(item)).filter((item): item is CashierPendingRequest => item !== null);
}

function normalizePendingRequest(value: unknown): CashierPendingRequest | null {
  const data = extractData(value);

  if (!isRecordLike(data)) {
    return null;
  }

  const transactionId =
    getString(data, 'transaction_id') ??
    getString(data, 'transactionId') ??
    getString(data, 'id') ??
    '';

  if (!transactionId) {
    return null;
  }

  return {
    transaction_id: transactionId,
    amount: getNumber(data, 'amount') ?? 0,
    currency: getString(data, 'currency') ?? 'IDR',
    requested_at: getString(data, 'requested_at') ?? getString(data, 'created_at'),
  };
}

function normalizeTransactionDetail(value: unknown): Transaction {
  const data = extractData(value);

  if (!isRecordLike(data)) {
    throw new Error('Detail transaksi tidak valid');
  }

  const transaction: Transaction = {
    id: typeof data.id === 'string' ? data.id : '',
    transaction_code: typeof data.transaction_code === 'string' ? data.transaction_code : '',
    entry_gate_id: typeof data.entry_gate_id === 'string' ? data.entry_gate_id : '',
    entry_method: typeof data.entry_method === 'string' ? data.entry_method : 'qr',
    rfid_card_id: typeof data.rfid_card_id === 'string' ? data.rfid_card_id : null,
    entry_qr_code: typeof data.entry_qr_code === 'string' ? data.entry_qr_code : null,
    entry_qr_code_image: typeof data.entry_qr_code_image === 'string' ? data.entry_qr_code_image : null,
    entry_at: typeof data.entry_at === 'string' ? data.entry_at : '',
    entry_photo_url: typeof data.entry_photo_url === 'string' ? data.entry_photo_url : null,
    entry_photo_path: typeof data.entry_photo_path === 'string' ? data.entry_photo_path : null,
    exit_photo_url: typeof data.exit_photo_url === 'string' ? data.exit_photo_url : null,
    exit_photo_path: typeof data.exit_photo_path === 'string' ? data.exit_photo_path : null,
    exit_gate_id: typeof data.exit_gate_id === 'string' ? data.exit_gate_id : null,
    exit_method: typeof data.exit_method === 'string' ? data.exit_method : null,
    exit_at: typeof data.exit_at === 'string' ? data.exit_at : null,
    vehicle_id: typeof data.vehicle_id === 'string' ? data.vehicle_id : null,
    fee_config_id: typeof data.fee_config_id === 'string' ? data.fee_config_id : null,
    calculated_fee: typeof data.calculated_fee === 'number' ? data.calculated_fee : null,
    holiday_rate_id: typeof data.holiday_rate_id === 'string' ? data.holiday_rate_id : null,
    status:
      data.status === 'open' ||
      data.status === 'awaiting_payment' ||
      data.status === 'paid' ||
      data.status === 'cancelled' ||
      data.status === 'exited' ||
      data.status === 'overridden'
        ? data.status
        : 'awaiting_payment',
    receipt_printed: typeof data.receipt_printed === 'boolean' ? data.receipt_printed : false,
    zone_id: typeof data.zone_id === 'string' ? data.zone_id : '',
    created_at: typeof data.created_at === 'string' ? data.created_at : '',
    updated_at: typeof data.updated_at === 'string' ? data.updated_at : '',
  };

  return transaction;
}

export async function getCashierStatus(): Promise<'online' | 'offline' | 'unknown'> {
  const response = await apiClient.get<CashierStatusResponse>('/gate/payments/cashier/status');
  return normalizeCashierStatus(response.data);
}

export async function notifyKioskToCashier(
  payload: CashierNotifyPayload
): Promise<{ notified: boolean; token: string | null }> {
  const response = await apiClient.post<CashierNotifyResponse>('/gate/payments/cashier/notify', payload);
  return normalizeCashierNotify(response.data);
}

export function listenAsCashier(token: string): EventSource {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
  return new EventSource(`${baseUrl}/api/v1/payments/cashier/listen?token=${encodeURIComponent(token)}`);
}

export function listenAsKiosk(transactionId: string, token?: string | null): EventSource {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
  const query = token ? `?token=${encodeURIComponent(token)}` : '';
  return new EventSource(`${baseUrl}/api/v1/gate/payments/cashier/listen/${transactionId}${query}`);
}

export async function getCashierTransactionDetail(transactionId: string): Promise<Transaction> {
  const response = await apiClient.get<{ success: boolean; meta?: { code?: string; message?: string }; data: unknown }>(
    `/payments/transaction/${transactionId}`
  );
  return normalizeTransactionDetail(response.data.data);
}

export async function payCash(payload: CashPaymentPayload): Promise<CashPaymentResponse> {
  const response = await apiClient.post<CashPaymentResponse>('/payments/cash', payload);
  return response.data;
}

export async function notifyCashierDone(payload: CashierDonePayload): Promise<void> {
  await apiClient.post('/payments/cashier/done', payload);
}

export async function getPendingCashierPayments(
  since?: string
): Promise<CashierPendingRequest[]> {
  const response = await apiClient.get<CashierPendingResponse>('/payments/cashier/pending', {
    params: since ? { since } : undefined,
  });

  return normalizePendingRequests(response.data);
}

export function normalizeCashierSseMessage(value: unknown): CashierSseMessage | null {
  const data = extractData(value);

  if (!isRecordLike(data)) {
    return null;
  }

  const transactionId =
    getString(data, 'transaction_id') ??
    getString(data, 'transactionId') ??
    getString(data, 'tx_id');

  if (!transactionId) {
    return null;
  }

  return {
    type:
      data.type === 'payment_request' ||
      data.type === 'cashier_done' ||
      data.type === 'cashier_cancel' ||
      data.type === 'done' ||
      data.type === 'cancel' ||
      data.type === 'completed' ||
      data.type === 'cancelled'
        ? data.type
        : undefined,
    transaction_id: transactionId,
    amount: getNumber(data, 'amount') ?? undefined,
    currency: getString(data, 'currency') ?? undefined,
    requested_at: getString(data, 'requested_at') ?? undefined,
    token: getString(data, 'token'),
  };
}
