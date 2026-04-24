import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from 'src/context/AuthContext';
import {
  getCashierTransactionDetail,
  getPendingCashierPayments,
  listenAsCashier,
  normalizeCashierSseMessage,
  notifyCashierDone,
  payCash,
} from 'src/lib/paymentCashierApi';
import type {
  CashierInboxConnectionState,
  CashierPendingRequest,
  CashierPaymentRequest,
} from 'src/types/paymentCashier';
import type { Transaction } from 'src/types/transaction';

interface UseCashierInboxReturn {
  connectionState: CashierInboxConnectionState;
  pendingRequests: CashierPendingRequest[];
  activeRequest: CashierPaymentRequest | null;
  activeTransaction: Transaction | null;
  isDetailLoading: boolean;
  isSubmitting: boolean;
  isLocked: boolean;
  errorMessage: string | null;
  cashTendered: string;
  setCashTendered: (value: string) => void;
  openRequest: (transactionId: string) => Promise<void>;
  closeRequest: () => void;
  submitCashPayment: () => Promise<void>;
  cancelCashPayment: () => Promise<void>;
  refreshPending: () => Promise<void>;
}

function mergePendingRequests(
  current: CashierPendingRequest[],
  incoming: CashierPendingRequest[]
): CashierPendingRequest[] {
  const byId = new Map<string, CashierPendingRequest>();

  current.forEach((item) => byId.set(item.transaction_id, item));
  incoming.forEach((item) => byId.set(item.transaction_id, item));

  return Array.from(byId.values()).sort((left, right) => {
    const leftTime = left.requested_at ? new Date(left.requested_at).getTime() : 0;
    const rightTime = right.requested_at ? new Date(right.requested_at).getTime() : 0;
    return rightTime - leftTime;
  });
}

function toRequestSummary(request: CashierPendingRequest | null, token: string | null): CashierPaymentRequest | null {
  if (!request) {
    return null;
  }

  return {
    transaction_id: request.transaction_id,
    amount: request.amount,
    currency: request.currency,
    requested_at: request.requested_at,
    token,
  };
}

export function useCashierInbox(enabled: boolean): UseCashierInboxReturn {
  const { token } = useAuth();
  const [connectionState, setConnectionState] = useState<CashierInboxConnectionState>('idle');
  const [pendingRequests, setPendingRequests] = useState<CashierPendingRequest[]>([]);
  const [activeRequest, setActiveRequest] = useState<CashierPaymentRequest | null>(null);
  const [activeTransaction, setActiveTransaction] = useState<Transaction | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cashTendered, setCashTendered] = useState<string>('');

  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const pollTimerRef = useRef<number | null>(null);
  const mountedRef = useRef<boolean>(false);
  const activeRequestRef = useRef<CashierPaymentRequest | null>(null);
  const pendingRequestsRef = useRef<CashierPendingRequest[]>([]);

  useEffect(() => {
    activeRequestRef.current = activeRequest;
  }, [activeRequest]);

  useEffect(() => {
    pendingRequestsRef.current = pendingRequests;
  }, [pendingRequests]);

  const clearTimers = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }

    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  const closeEventSource = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  const refreshPending = useCallback(async (): Promise<void> => {
    try {
      const pending = await getPendingCashierPayments();
      setPendingRequests(pending);
    } catch (error) {
      console.warn('Failed to refresh cashier pending list:', error);
    }
  }, []);

  const schedulePolling = useCallback(() => {
    clearTimers();
    const poll = async (): Promise<void> => {
      await refreshPending();
      if (!mountedRef.current) {
        return;
      }

      pollTimerRef.current = window.setTimeout(() => {
        void poll();
      }, 10000);
    };

    pollTimerRef.current = window.setTimeout(() => {
      void poll();
    }, 10000);
  }, [clearTimers, refreshPending]);

  const openRequest = useCallback(
    async (transactionId: string): Promise<void> => {
      setIsDetailLoading(true);
      setErrorMessage(null);

      try {
        const detail = await getCashierTransactionDetail(transactionId);
        const request = pendingRequestsRef.current.find((item) => item.transaction_id === transactionId) ?? null;
        const summary = toRequestSummary(request, token);

        setActiveTransaction(detail);
        setActiveRequest(summary ?? {
          transaction_id: transactionId,
          amount: detail.calculated_fee ?? 0,
          currency: 'IDR',
          requested_at: request?.requested_at ?? null,
          token,
        });
        setCashTendered('');
        setIsLocked(false);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Gagal memuat detail transaksi');
      } finally {
        setIsDetailLoading(false);
      }
    },
    [token]
  );

  const closeRequest = useCallback((): void => {
    if (isLocked || isSubmitting) {
      return;
    }

    setActiveRequest(null);
    setActiveTransaction(null);
    setCashTendered('');
    setErrorMessage(null);
    setIsLocked(false);
  }, [isLocked, isSubmitting]);

  const finalizePayment = useCallback(
    async (type: 'done' | 'cancel'): Promise<void> => {
      if (!activeRequestRef.current) {
        setErrorMessage('Transaksi aktif tidak ditemukan');
        return;
      }

      setIsSubmitting(true);
      setErrorMessage(null);

      try {
        await notifyCashierDone({
          type,
          transaction_id: activeRequestRef.current.transaction_id,
        });

        setPendingRequests((previous) =>
          previous.filter((item) => item.transaction_id !== activeRequestRef.current?.transaction_id)
        );
        setActiveRequest(null);
        setActiveTransaction(null);
        setCashTendered('');
        setIsLocked(false);
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Gagal mengirim status selesai ke kiosk');
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  const submitCashPayment = useCallback(async (): Promise<void> => {
    if (!activeRequestRef.current || !activeTransaction) {
      setErrorMessage('Transaksi aktif tidak ditemukan');
      return;
    }

    const tenderedAmount = Number(cashTendered);
    if (!Number.isFinite(tenderedAmount) || tenderedAmount <= 0) {
      setErrorMessage('Masukkan nominal uang yang valid');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await payCash({
        transaction_id: activeRequestRef.current.transaction_id,
        cash_tendered: tenderedAmount,
      });
      setIsLocked(true);
      await finalizePayment('done');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal memproses pembayaran tunai');
    } finally {
      setIsSubmitting(false);
    }
  }, [activeTransaction, cashTendered, finalizePayment]);

  const cancelCashPayment = useCallback(async (): Promise<void> => {
    if (!activeRequestRef.current) {
      setErrorMessage('Transaksi aktif tidak ditemukan');
      return;
    }

    await finalizePayment('cancel');
  }, [finalizePayment]);

  const connect = useCallback(async (): Promise<void> => {
    if (!mountedRef.current || !token || !enabled) {
      setConnectionState('idle');
      return;
    }

    closeEventSource();
    setConnectionState(eventSourceRef.current ? 'reconnecting' : 'connecting');

    const source = listenAsCashier(token);
    eventSourceRef.current = source;

    source.onopen = () => {
      setConnectionState('listening');
      clearTimers();
    };

    source.addEventListener('payment_request', (event) => {
      try {
        const rawData: string = (event as MessageEvent<string>).data;
        const parsedPayload: unknown = JSON.parse(rawData);
        const parsed = normalizeCashierSseMessage(parsedPayload);
        if (!parsed) {
          return;
        }

        const nextRequest: CashierPendingRequest = {
          transaction_id: parsed.transaction_id ?? '',
          amount: parsed.amount ?? 0,
          currency: parsed.currency ?? 'IDR',
          requested_at: parsed.requested_at ?? null,
        };

        setPendingRequests((previous) => mergePendingRequests(previous, [nextRequest]));
        setActiveRequest({
          transaction_id: nextRequest.transaction_id,
          amount: nextRequest.amount,
          currency: nextRequest.currency,
          requested_at: nextRequest.requested_at,
          token: parsed.token ?? token,
        });
        void openRequest(nextRequest.transaction_id);
      } catch (error) {
        console.warn('Failed to handle cashier payment_request event:', error);
      }
    });

    source.onmessage = (event) => {
      try {
        const rawData: string = (event as MessageEvent<string>).data;
        const parsedPayload: unknown = JSON.parse(rawData);
        const parsed = normalizeCashierSseMessage(parsedPayload);
        if (!parsed || parsed.type !== 'payment_request') {
          return;
        }

        const nextRequest: CashierPendingRequest = {
          transaction_id: parsed.transaction_id ?? '',
          amount: parsed.amount ?? 0,
          currency: parsed.currency ?? 'IDR',
          requested_at: parsed.requested_at ?? null,
        };

        setPendingRequests((previous) => mergePendingRequests(previous, [nextRequest]));
        setActiveRequest({
          transaction_id: nextRequest.transaction_id,
          amount: nextRequest.amount,
          currency: nextRequest.currency,
          requested_at: nextRequest.requested_at,
          token: parsed.token ?? token,
        });
        void openRequest(nextRequest.transaction_id);
      } catch (error) {
        console.warn('Unable to parse cashier SSE message:', error);
      }
    };

    source.onerror = () => {
      setConnectionState('fallback_polling');
      closeEventSource();
      clearTimers();
      schedulePolling();
      reconnectTimerRef.current = window.setTimeout(() => {
        void connect();
      }, 5000);
    };
  }, [clearTimers, closeEventSource, enabled, openRequest, schedulePolling, token]);

  useEffect(() => {
    mountedRef.current = true;

    if (enabled && token) {
      void connect();
      void refreshPending();
    } else {
      setConnectionState('idle');
      closeEventSource();
      clearTimers();
    }

    return () => {
      mountedRef.current = false;
      clearTimers();
      closeEventSource();
    };
  }, [clearTimers, closeEventSource, connect, enabled, refreshPending, token]);

  const selectedRequest = useMemo(() => activeRequest, [activeRequest]);

  return {
    connectionState,
    pendingRequests,
    activeRequest: selectedRequest,
    activeTransaction,
    isDetailLoading,
    isSubmitting,
    isLocked,
    errorMessage,
    cashTendered,
    setCashTendered,
    openRequest,
    closeRequest,
    submitCashPayment,
    cancelCashPayment,
    refreshPending,
  };
}
