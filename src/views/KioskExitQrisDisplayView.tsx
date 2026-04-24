import type React from 'react';

interface QrisDisplayViewProps {
  qrisImageUrl: string;
  amount: number;
  countdownSeconds: number;
  onRefresh: () => void;
  onChangeMethod: () => void;
  error?: string | null;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function KioskExitQrisDisplayView({
  qrisImageUrl,
  amount,
  countdownSeconds,
  onRefresh,
  onChangeMethod,
  error,
}: QrisDisplayViewProps): React.JSX.Element {
  const minutes = Math.floor(countdownSeconds / 60);
  const seconds = countdownSeconds % 60;
  const progressPercent = Math.max(0, Math.min(100, (countdownSeconds / 30) * 100));

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950 p-4 text-white">
      <div className="w-full max-w-3xl space-y-6 rounded-3xl border border-white/10 bg-slate-900/85 p-6 shadow-2xl backdrop-blur">
        <div className="text-center">
          <p className="text-sm uppercase tracking-[0.24em] text-cyan-300">QRIS</p>
          <h1 className="mt-2 text-4xl font-bold">Scan untuk membayar</h1>
          <p className="mt-3 text-lg text-slate-300">{formatCurrency(amount)}</p>
        </div>

        <div className="rounded-3xl bg-white p-6">
          <img src={qrisImageUrl} alt="QRIS" className="mx-auto h-80 w-80 object-contain" />
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
          <p className="text-sm text-slate-400">Sisa waktu pembayaran</p>
          <p className="mt-2 text-4xl font-black">
            {minutes}:{seconds.toString().padStart(2, '0')}
          </p>
          <div className="mt-4 overflow-hidden rounded-full bg-slate-700">
            <div className="h-2 bg-cyan-400 transition-all duration-1000" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        {error ? (
          <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-4 text-center text-red-100">
            {error}
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-2">
          <button
            onClick={onRefresh}
            className="rounded-2xl border border-cyan-300/30 bg-cyan-500/10 px-5 py-4 text-lg font-semibold text-cyan-100 transition hover:bg-cyan-500/20"
          >
            Cek ulang
          </button>
          <button
            onClick={onChangeMethod}
            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-lg font-semibold transition hover:bg-white/10"
          >
            Ganti metode bayar
          </button>
        </div>
      </div>
    </div>
  );
}

export default KioskExitQrisDisplayView;
