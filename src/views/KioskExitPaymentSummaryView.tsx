import type React from 'react';
import type { ExitFlowTransaction } from 'src/types/kiosk-exit';
import type { GateCashierMode } from 'src/types/gateCashier';

interface PaymentSummaryViewProps {
  transaction: ExitFlowTransaction;
  cashierStatus: 'online' | 'offline' | 'unknown';
  cashierMode: GateCashierMode | 'unknown';
  onPayClick: () => void;
  onCashClick: () => void;
  isLoading?: boolean;
}

function formatCurrency(amount: number | null): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount ?? 0);
}

function formatDateTime(value: string | null): string {
  if (!value) {
    return '-';
  }

  return new Date(value).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function KioskExitPaymentSummaryView({
  transaction,
  cashierStatus,
  cashierMode,
  onPayClick,
  onCashClick,
  isLoading = false,
}: PaymentSummaryViewProps): React.JSX.Element {
  const cashAvailable = cashierMode === 'with_cashier' && cashierStatus === 'online';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-4 text-white">
      <div className="w-full max-w-3xl space-y-6 rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl backdrop-blur">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">Transaksi Aktif</p>
            <h1 className="mt-2 text-3xl font-bold">Pilih metode pembayaran</h1>
          </div>
          <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm">
            {transaction.transaction_code}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-400">Waktu masuk</p>
            <p className="mt-2 text-lg font-semibold">{formatDateTime(transaction.entry_at)}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-400">Waktu keluar</p>
            <p className="mt-2 text-lg font-semibold">{formatDateTime(transaction.exit_at)}</p>
          </div>
        </div>

        <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/10 p-6 text-center">
          <p className="text-sm uppercase tracking-[0.24em] text-emerald-200">Nominal Bayar</p>
          <p className="mt-3 text-5xl font-black text-emerald-300">
            {formatCurrency(transaction.calculated_fee)}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <button
            onClick={onPayClick}
            disabled={isLoading}
            className="rounded-3xl bg-cyan-500 px-6 py-6 text-left transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <p className="text-sm uppercase tracking-[0.22em] text-cyan-950">QRIS</p>
            <p className="mt-2 text-2xl font-bold text-cyan-950">Bayar mandiri</p>
            <p className="mt-2 text-sm text-cyan-950/80">Tampilkan QRIS di layar kiosk untuk langsung dipindai.</p>
          </button>

          {cashAvailable ? (
            <button
              onClick={onCashClick}
              disabled={isLoading}
              className="rounded-3xl border border-amber-300/30 bg-amber-500/10 px-6 py-6 text-left transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <p className="text-sm uppercase tracking-[0.22em] text-amber-200">Tunai</p>
              <p className="mt-2 text-2xl font-bold">Bayar ke kasir</p>
              <p className="mt-2 text-sm text-amber-100/80">Kasir tersedia dan siap menerima pembayaran.</p>
            </button>
          ) : cashierMode !== 'with_cashier' ? (
            <div className="rounded-3xl border border-slate-400/30 bg-slate-500/10 px-6 py-6 text-left">
              <p className="text-sm uppercase tracking-[0.22em] text-slate-200">Tunai</p>
              <p className="mt-2 text-2xl font-bold">Mode gate tidak mendukung tunai</p>
              <p className="mt-2 text-sm text-slate-100/80">Gunakan QRIS untuk transaksi ini.</p>
            </div>
          ) : (
            <div className="rounded-3xl border border-amber-300/30 bg-amber-500/10 px-6 py-6 text-left">
              <p className="text-sm uppercase tracking-[0.22em] text-amber-200">Tunai</p>
              <p className="mt-2 text-2xl font-bold">Kasir tidak tersedia</p>
              <p className="mt-2 text-sm text-amber-100/80">
                Gunakan QRIS atau tunggu kasir online.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default KioskExitPaymentSummaryView;
