import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getTransactionPayment,
  identifyTransactionByCode,
  initiateQrisPayment,
  pollPaymentStatus,
  submitExitRecording,
} from 'src/lib/kioskExitApi';
import { getGate } from 'src/lib/gateApi';
import {
  getCashierStatus,
  listenAsKiosk,
  notifyKioskToCashier,
} from 'src/lib/paymentCashierApi';
import { ERROR_CODES, OPERATION_TIMEOUTS, POLLING_CONFIG } from 'src/lib/kioskExitConstants';
import { isValidTransactionCode } from 'src/lib/qrUtils';
import type {
  ExitFlowContext,
  ExitFlowError,
  ExitFlowPayment,
  ExitFlowState,
  ExitFlowTransaction,
} from 'src/types/kiosk-exit';

interface UseExitFlowOptions {
  exitGateId: string;
}

interface UseExitFlowReturn {
  currentState: ExitFlowState;
  context: ExitFlowContext;
  lastError: ExitFlowError | null;
  submitQrCode: (qrCode: string) => Promise<void>;
  initiatePayment: () => Promise<void>;
  chooseCashPayment: () => Promise<void>;
  retryQris: () => Promise<void>;
  backToPaymentSelection: () => void;
  resetFlow: () => void;
}

const initialContext: ExitFlowContext = {
  transactionCode: '',
  activeTransaction: null,
  activePayment: null,
  cashierStatus: 'unknown',
  cashierMode: 'unknown',
  cashierNotificationSent: false,
  errorMessage: null,
  countdownSeconds: 0,
  cashierTimeoutSeconds: 0,
};

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function useExitFlow(options: UseExitFlowOptions): UseExitFlowReturn {
  const [currentState, setCurrentState] = useState<ExitFlowState>('idle');
  const [context, setContext] = useState<ExitFlowContext>(initialContext);
  const [lastError, setLastError] = useState<ExitFlowError | null>(null);

  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cashierTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cashierConfirmRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cashierSourceRef = useRef<EventSource | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  const clearCashierSource = useCallback(() => {
    if (cashierSourceRef.current) {
      cashierSourceRef.current.close();
      cashierSourceRef.current = null;
    }
  }, []);

  const clearCashierTimers = useCallback(() => {
    if (cashierTimeoutRef.current) {
      clearTimeout(cashierTimeoutRef.current);
      cashierTimeoutRef.current = null;
    }

    if (cashierConfirmRef.current) {
      clearTimeout(cashierConfirmRef.current);
      cashierConfirmRef.current = null;
    }
  }, []);

  const scheduleReset = useCallback(() => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    resetTimerRef.current = setTimeout(() => {
      setCurrentState('idle');
      setContext(initialContext);
      setLastError(null);
    }, OPERATION_TIMEOUTS.SUCCESS_DISPLAY_MS);
  }, []);

  const refreshCashierContext = useCallback(
    async (
      transaction: ExitFlowTransaction
    ): Promise<{ cashierStatus: 'online' | 'offline' | 'unknown'; cashierMode: 'with_cashier' | 'manless' | 'unknown' }> => {
      const [cashierStatus, gateResult] = await Promise.allSettled([
        getCashierStatus(),
        transaction.zone_id ? getGate(transaction.zone_id, options.exitGateId) : Promise.resolve(null),
      ]);

      const nextCashierStatus =
        cashierStatus.status === 'fulfilled' ? cashierStatus.value : 'unknown';
      const nextCashierMode =
        gateResult.status === 'fulfilled' && gateResult.value?.mode === 'with_cashier'
          ? 'with_cashier'
          : gateResult.status === 'fulfilled' && gateResult.value?.mode === 'manless'
            ? 'manless'
            : 'unknown';

      setContext((prev) => ({
        ...prev,
        cashierStatus: nextCashierStatus,
        cashierMode: nextCashierMode,
      }));
      return {
        cashierStatus: nextCashierStatus,
        cashierMode: nextCashierMode,
      };
    },
    [options.exitGateId]
  );

  const pushError = useCallback((step: ExitFlowState, code: string, message: string) => {
    setLastError({
      step,
      code,
      message,
      timestamp: Date.now(),
    });
    setContext((prev) => ({ ...prev, errorMessage: message }));
    setCurrentState(code === ERROR_CODES.PAYMENT_EXPIRED ? 'expired' : 'error');
  }, []);

  const transitionToSuccess = useCallback(() => {
    clearPolling();
    clearCashierSource();
    clearCashierTimers();
    setLastError(null);
    setContext((prev) => ({ ...prev, errorMessage: null }));
    setCurrentState('payment_success');
    scheduleReset();
  }, [clearCashierSource, clearCashierTimers, clearPolling, scheduleReset]);

  const startQrisPolling = useCallback((payment: ExitFlowPayment) => {
    clearPolling();
    setCurrentState('waiting_qris_payment');
    setContext((prev) => ({
      ...prev,
      activePayment: payment,
      errorMessage: null,
      countdownSeconds: payment.qris_expires_at
        ? Math.max(0, Math.floor((new Date(payment.qris_expires_at).getTime() - Date.now()) / 1000))
        : POLLING_CONFIG.TIMEOUT_MS / 1000,
    }));
    setLastError(null);

    countdownIntervalRef.current = setInterval(() => {
      setContext((prev) => ({
        ...prev,
        countdownSeconds: Math.max(0, prev.countdownSeconds - 1),
      }));
    }, 1000);

    let attempts = 0;
    const poll = async () => {
      attempts += 1;
      if (attempts > POLLING_CONFIG.MAX_ATTEMPTS) {
        clearPolling();
        pushError('waiting_qris_payment', ERROR_CODES.PAYMENT_TIMEOUT, 'Menunggu pembayaran terlalu lama');
        return;
      }

      try {
        const latest = await pollPaymentStatus(payment.id);
        setContext((prev) => ({ ...prev, activePayment: latest }));

        if (latest.status === 'completed') {
          clearPolling();
          transitionToSuccess();
          return;
        }

        if (latest.status === 'expired') {
          clearPolling();
          setCurrentState('expired');
          setContext((prev) => ({
            ...prev,
            activePayment: latest,
            errorMessage: 'QRIS kedaluwarsa',
          }));
          setLastError({
            step: 'waiting_qris_payment',
            code: ERROR_CODES.PAYMENT_EXPIRED,
            message: 'QRIS kedaluwarsa',
            timestamp: Date.now(),
          });
          return;
        }

        if (latest.status === 'failed' || latest.status === 'cancelled') {
          clearPolling();
          setCurrentState('payment_failed');
          setContext((prev) => ({
            ...prev,
            activePayment: latest,
            errorMessage: 'Pembayaran gagal',
          }));
          setLastError({
            step: 'waiting_qris_payment',
            code: ERROR_CODES.PAYMENT_FAILED,
            message: 'Pembayaran gagal',
            timestamp: Date.now(),
          });
          return;
        }
      } catch (error) {
        clearPolling();
        pushError(
          'waiting_qris_payment',
          ERROR_CODES.PAYMENT_FAILED,
          getErrorMessage(error, 'Gagal mengecek status pembayaran')
        );
      }
    };

    void poll();
    pollIntervalRef.current = setInterval(() => {
      void poll();
    }, POLLING_CONFIG.INTERVAL_MS);
  }, [clearPolling, pushError, transitionToSuccess]);

  const restoreOrSelectPayment = useCallback(async (transaction: ExitFlowTransaction) => {
    const [cashierContext, existingPayment] = await Promise.all([
      refreshCashierContext(transaction),
      getTransactionPayment(transaction.id),
    ]);

    if (existingPayment?.status === 'completed') {
      setContext((prev) => ({
        ...prev,
        activeTransaction: transaction,
        activePayment: existingPayment,
        cashierStatus: cashierContext.cashierStatus,
        cashierMode: cashierContext.cashierMode,
      }));
      transitionToSuccess();
      return;
    }

    if (existingPayment?.status === 'pending' && existingPayment.qris_image_url) {
      setContext((prev) => ({
        ...prev,
        activeTransaction: transaction,
        activePayment: existingPayment,
        cashierStatus: cashierContext.cashierStatus,
        cashierMode: cashierContext.cashierMode,
      }));
      startQrisPolling(existingPayment);
      return;
    }

    setContext((prev) => ({
      ...prev,
      activeTransaction: transaction,
      activePayment: existingPayment,
      cashierStatus: cashierContext.cashierStatus,
      cashierMode: cashierContext.cashierMode,
      errorMessage: null,
    }));
    setCurrentState('payment_selection');
  }, [refreshCashierContext, startQrisPolling, transitionToSuccess]);

  const submitQrCode = useCallback(async (qrCode: string) => {
    const normalizedCode = qrCode.trim();
    if (!isValidTransactionCode(normalizedCode)) {
      pushError('idle', ERROR_CODES.INVALID_QR_FORMAT, 'Kode transaksi tidak valid');
      return;
    }

    clearPolling();
    clearCashierSource();
    clearCashierTimers();
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    setCurrentState('looking_up_transaction');
    setLastError(null);
    setContext((prev) => ({
      ...initialContext,
      transactionCode: normalizedCode,
      cashierStatus: prev.cashierStatus,
      cashierMode: prev.cashierMode,
    }));

    try {
      const transaction = await identifyTransactionByCode(normalizedCode);
      setContext((prev) => ({ ...prev, activeTransaction: transaction }));

      if (transaction.status === 'cancelled' || transaction.status === 'exited' || transaction.status === 'paid') {
        pushError('looking_up_transaction', ERROR_CODES.IDENTIFICATION_FAILED, 'Transaksi sudah selesai');
        return;
      }

      if (transaction.status === 'awaiting_payment') {
        setCurrentState('transaction_found');
        await restoreOrSelectPayment(transaction);
        return;
      }

      if (transaction.status !== 'open') {
        pushError('looking_up_transaction', ERROR_CODES.IDENTIFICATION_FAILED, 'Status transaksi tidak didukung');
        return;
      }

      setCurrentState('recording_exit');
      const exitedTransaction = await submitExitRecording(
        transaction.id,
        options.exitGateId,
        undefined,
        transaction.vehicle_type_id
      );

      await restoreOrSelectPayment(exitedTransaction);
    } catch (error) {
      pushError(
        currentState === 'recording_exit' ? 'recording_exit' : 'looking_up_transaction',
        ERROR_CODES.IDENTIFICATION_FAILED,
        getErrorMessage(error, 'Gagal mencari transaksi')
      );
    }
  }, [clearCashierSource, clearCashierTimers, clearPolling, currentState, options.exitGateId, pushError, restoreOrSelectPayment]);

  const initiatePayment = useCallback(async () => {
    if (!context.activeTransaction) {
      pushError('payment_selection', ERROR_CODES.QRIS_INITIATION_FAILED, 'Transaksi aktif tidak ditemukan');
      return;
    }

    if (
      context.activePayment &&
      context.activePayment.status === 'pending' &&
      context.activePayment.qris_image_url
    ) {
      startQrisPolling(context.activePayment);
      return;
    }

    setCurrentState('creating_qris');
    setContext((prev) => ({ ...prev, errorMessage: null }));

    try {
      const payment = await initiateQrisPayment(context.activeTransaction.id);

      if (payment.status === 'completed') {
        setContext((prev) => ({ ...prev, activePayment: payment }));
        transitionToSuccess();
        return;
      }

      if (payment.status === 'expired') {
        setContext((prev) => ({ ...prev, activePayment: payment, errorMessage: 'QRIS kedaluwarsa' }));
        setCurrentState('expired');
        return;
      }

      if (payment.status === 'failed' || payment.status === 'cancelled') {
        setContext((prev) => ({ ...prev, activePayment: payment, errorMessage: 'Pembayaran gagal' }));
        setCurrentState('payment_failed');
        return;
      }

      startQrisPolling(payment);
    } catch (error) {
      pushError(
        'creating_qris',
        ERROR_CODES.QRIS_INITIATION_FAILED,
        getErrorMessage(error, 'Gagal membuat pembayaran QRIS')
      );
    }
  }, [context.activePayment, context.activeTransaction, pushError, startQrisPolling, transitionToSuccess]);

  const chooseCashPayment = useCallback(async () => {
    if (!context.activeTransaction) {
      pushError('payment_selection', ERROR_CODES.CASHIER_NOTIFY_FAILED, 'Transaksi aktif tidak ditemukan');
      return;
    }

    if (context.cashierMode !== 'with_cashier' || context.cashierStatus !== 'online') {
      pushError('payment_selection', ERROR_CODES.CASHIER_STATUS_FAILED, 'Kasir tidak tersedia');
      return;
    }

    try {
      const amount = context.activeTransaction.calculated_fee ?? 0;
      const notifyResult = await notifyKioskToCashier({
        type: 'cash',
        transaction_id: context.activeTransaction.id,
        amount,
      });

      clearCashierTimers();

      setContext((prev) => ({
        ...prev,
        cashierStatus: 'online',
        cashierMode: 'with_cashier',
        cashierNotificationSent: notifyResult.notified,
        errorMessage: null,
        cashierTimeoutSeconds: Math.ceil(OPERATION_TIMEOUTS.CASHIER_RESPONSE_MS / 1000),
      }));
      setCurrentState('waiting_cashier');
      setLastError(null);

      clearCashierSource();
      const source = listenAsKiosk(context.activeTransaction.id, notifyResult.token);
      cashierSourceRef.current = source;

      const finalizeDone = (): void => {
        clearCashierTimers();
        setCurrentState('cashier_confirmed');
        setContext((prev) => ({
          ...prev,
          cashierTimeoutSeconds: 0,
          errorMessage: null,
        }));

        cashierConfirmRef.current = setTimeout(() => {
          transitionToSuccess();
        }, 750);
      };

      const handleCancel = (): void => {
        clearCashierTimers();
        clearCashierSource();
        setCurrentState('cancelled');
        setContext((prev) => ({
          ...prev,
          cashierTimeoutSeconds: 0,
          errorMessage: 'Pembayaran tunai dibatalkan oleh kasir',
        }));
      };

      const startTimeout = (): void => {
        clearCashierTimers();
        cashierTimeoutRef.current = setTimeout(() => {
          clearCashierSource();
          setCurrentState('timeout');
          setContext((prev) => ({
            ...prev,
            cashierTimeoutSeconds: 0,
            errorMessage: 'Kasir tidak merespons',
          }));
        }, OPERATION_TIMEOUTS.CASHIER_RESPONSE_MS);
      };

      startTimeout();

      source.addEventListener('cashier_done', finalizeDone);
      source.addEventListener('done', finalizeDone);
      source.addEventListener('completed', finalizeDone);
      source.addEventListener('cashier_cancel', handleCancel);
      source.addEventListener('cancel', handleCancel);
      source.addEventListener('cancelled', handleCancel);
      source.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data) as { type?: string; status?: string };
          if (
            payload.type === 'cashier_done' ||
            payload.type === 'done' ||
            payload.status === 'completed' ||
            payload.status === 'paid' ||
            payload.status === 'success'
          ) {
            finalizeDone();
            return;
          }

          if (
            payload.type === 'cashier_cancel' ||
            payload.type === 'cancel' ||
            payload.status === 'cancelled'
          ) {
            handleCancel();
          }
        } catch (error) {
          console.warn('Unable to parse cashier SSE message:', error);
        }
      };
      source.onerror = () => {
        console.warn('Cashier SSE connection interrupted');
      };
    } catch (error) {
      pushError(
        'payment_selection',
        ERROR_CODES.CASHIER_NOTIFY_FAILED,
        getErrorMessage(error, 'Gagal menghubungi kasir')
      );
    }
  }, [clearCashierSource, clearCashierTimers, context.activeTransaction, context.cashierMode, context.cashierStatus, pushError, transitionToSuccess]);

  const retryQris = useCallback(async () => {
    setContext((prev) => ({ ...prev, activePayment: null, errorMessage: null, countdownSeconds: 0 }));
    await initiatePayment();
  }, [initiatePayment]);

  const backToPaymentSelection = useCallback(() => {
    clearPolling();
    clearCashierSource();
    clearCashierTimers();
    setCurrentState('payment_selection');
    setContext((prev) => ({
      ...prev,
      errorMessage: null,
      countdownSeconds: 0,
    }));
    setLastError(null);
  }, [clearCashierSource, clearCashierTimers, clearPolling]);

  const resetFlow = useCallback(() => {
    clearPolling();
    clearCashierSource();
    clearCashierTimers();
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setCurrentState('idle');
    setContext(initialContext);
    setLastError(null);
  }, [clearCashierSource, clearCashierTimers, clearPolling]);

  useEffect(() => {
    return () => {
      clearPolling();
      clearCashierSource();
      clearCashierTimers();
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, [clearCashierSource, clearCashierTimers, clearPolling]);

  return useMemo(() => ({
    currentState,
    context,
    lastError,
    submitQrCode,
    initiatePayment,
    chooseCashPayment,
    retryQris,
    backToPaymentSelection,
    resetFlow,
  }), [
    backToPaymentSelection,
    chooseCashPayment,
    context,
    currentState,
    initiatePayment,
    lastError,
    resetFlow,
    retryQris,
    submitQrCode,
  ]);
}

export default useExitFlow;
