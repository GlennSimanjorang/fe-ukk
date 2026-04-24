import type { Transaction } from 'src/types/transaction';

export type CashierListenEventType =
  | 'payment_request'
  | 'cashier_done'
  | 'cashier_cancel'
  | 'done'
  | 'cancel'
  | 'completed'
  | 'cancelled';

export type CashierInboxConnectionState =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'reconnecting'
  | 'fallback_polling'
  | 'error';

export interface CashierStatusPayload {
  status?: 'online' | 'offline' | 'unknown';
  online?: boolean;
}

export interface CashierStatusResponse {
  success: boolean;
  meta?: {
    code?: string;
    message?: string;
  };
  data: CashierStatusPayload;
}

export interface CashierNotifyPayload {
  type: 'cash';
  transaction_id: string;
  amount: number;
}

export interface CashierNotifyResponsePayload {
  notified?: boolean;
  token?: string | null;
}

export interface CashierNotifyResponse {
  success: boolean;
  meta?: {
    code?: string;
    message?: string;
  };
  data: CashierNotifyResponsePayload;
}

export interface CashierDonePayload {
  type: 'done' | 'cancel';
  transaction_id: string;
}

export interface CashPaymentPayload {
  transaction_id: string;
  cash_tendered: number;
}

export interface CashPaymentResponsePayload {
  payment_id?: string;
  transaction_id?: string;
  status?: string;
  amount?: number;
  change?: number;
  change_amount?: number;
}

export interface CashPaymentResponse {
  success: boolean;
  meta?: {
    code?: string;
    message?: string;
  };
  data: CashPaymentResponsePayload;
}

export interface CashierPaymentRequest {
  transaction_id: string;
  amount: number;
  currency: string;
  requested_at: string | null;
  token: string | null;
}

export interface CashierTransactionDetail extends Transaction {}

export interface CashierPendingRequest {
  transaction_id: string;
  amount: number;
  currency: string;
  requested_at: string | null;
}

export interface CashierPendingResponse {
  success: boolean;
  meta?: {
    code?: string;
    message?: string;
  };
  data: CashierPendingRequest[] | {
    items?: CashierPendingRequest[];
    data?: CashierPendingRequest[];
  };
}

export interface CashierSseMessage {
  type?: CashierListenEventType;
  transaction_id?: string;
  amount?: number;
  currency?: string;
  requested_at?: string;
  token?: string | null;
}
