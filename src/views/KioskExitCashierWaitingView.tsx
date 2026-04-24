import type React from 'react';

interface KioskExitCashierWaitingViewProps {
  cashierStatus: 'online' | 'offline' | 'unknown';
  notificationSent: boolean;
  onBack: () => void;
}

export function KioskExitCashierWaitingView({
  cashierStatus,
  notificationSent,
  onBack,
}: KioskExitCashierWaitingViewProps): React.JSX.Element {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950 p-4 text-white">
      <div className="w-full max-w-2xl space-y-6 rounded-3xl border border-white/10 bg-slate-900/85 p-6 text-center shadow-2xl backdrop-blur">
        <p className="text-sm uppercase tracking-[0.24em] text-amber-300">Tunai</p>
        <h1 className="text-4xl font-bold">Menunggu kasir</h1>
        <p className="text-lg text-slate-300">Silakan lakukan pembayaran tunai ke kasir yang bertugas.</p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-400">Status kasir</p>
            <p className="mt-2 text-2xl font-bold capitalize">{cashierStatus}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-sm text-slate-400">Permintaan kasir</p>
            <p className="mt-2 text-2xl font-bold">{notificationSent ? 'Sudah dikirim' : 'Belum dikirim'}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-300/30 bg-amber-500/10 p-4 text-amber-100">
          Sistem akan otomatis pindah ke status sukses saat kasir menyelesaikan transaksi.
        </div>

        <button
          onClick={onBack}
          className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-lg font-semibold transition hover:bg-white/10"
        >
          Kembali ke pilihan pembayaran
        </button>
      </div>
    </div>
  );
}

export default KioskExitCashierWaitingView;
