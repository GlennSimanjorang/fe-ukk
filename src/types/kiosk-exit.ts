/**
 * Kiosk Exit Flow - Type Definitions
 * Types aligned with the exit-gate orchestration flow.
 */

import type { GateCashierMode } from 'src/types/gateCashier';

export type ExitFlowState =
  | 'idle'
  | 'looking_up_transaction'
  | 'transaction_found'
  | 'recording_exit'
  | 'payment_selection'
  | 'creating_qris'
  | 'waiting_qris_payment'
  | 'waiting_cashier'
  | 'cashier_confirmed'
  | 'cancelled'
  | 'timeout'
  | 'payment_success'
  | 'payment_failed'
  | 'expired'
  | 'error';

export type TransactionStatus =
  | 'open'
  | 'awaiting_payment'
  | 'paid'
  | 'exited'
  | 'cancelled'
  | 'overridden';

export type PaymentStatus =
  | 'pending'
  | 'completed'
  | 'expired'
  | 'failed'
  | 'cancelled';

export type CashierAvailability = 'online' | 'offline' | 'unknown';

export interface ExitFlowTransaction {
  id: string;
  transaction_code: string;
  entry_at: string;
  exit_at: string | null;
  calculated_fee: number | null;
  status: TransactionStatus;
  zone_id?: string;
  entry_gate_id?: string;
  exit_gate_id?: string | null;
  vehicle_type_id?: string;
  entry_photo_url?: string | null;
}

export interface ExitFlowPayment {
  id: string;
  transaction_id: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  qris_image_url: string | null;
  qris_expires_at: string | null;
}

export interface ExitFlowContext {
  transactionCode: string;
  activeTransaction: ExitFlowTransaction | null;
  activePayment: ExitFlowPayment | null;
  cashierStatus: CashierAvailability;
  cashierMode: GateCashierMode | 'unknown';
  cashierNotificationSent: boolean;
  errorMessage: string | null;
  countdownSeconds: number;
  cashierTimeoutSeconds: number;
}

export interface ExitFlowError {
  step: ExitFlowState;
  code: string;
  message: string;
  timestamp: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  meta?: {
    code: string;
    message: string;
  };
  data: T;
}

export interface LookupTransactionResponse extends ApiEnvelope<ExitFlowTransaction> {}

export interface RecordExitResponse extends ApiEnvelope<ExitFlowTransaction> {
  data: ExitFlowTransaction & {
    duration_minutes?: number;
    duration_hours?: number;
    fee_currency?: string;
  };
}

export interface TransactionPaymentResponse extends ApiEnvelope<{
  id: string;
  payment_id?: string;
  transaction_id: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  qris_image_url?: string | null;
  qris_expires_at?: string | null;
}> {}

export interface QrisInitiationResponse extends ApiEnvelope<{
  id?: string;
  payment_id?: string;
  transaction_id: string;
  qris_image_url: string;
  qris_expires_at?: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
}> {}

export interface PaymentPollResponse extends ApiEnvelope<{
  id?: string;
  payment_id?: string;
  transaction_id: string;
  status: PaymentStatus;
  qris_image_url?: string | null;
  qris_expires_at?: string | null;
  amount?: number;
  currency?: string;
  paid_at?: string;
}> {}

export interface CashierStatusResponse extends ApiEnvelope<{
  status?: CashierAvailability;
  online?: boolean;
}> {}

export interface CashierNotifyResponse extends ApiEnvelope<{
  notified?: boolean;
  token?: string;
}> {}

export interface QrScannerResult {
  raw: string;
  code?: string;
  isValid: boolean;
  extractedAt: number;
}
