import type React from 'react';

interface KioskExitResultViewProps {
  variant: 'expired' | 'failed' | 'error';
  title: string;
  message: string;
  onPrimaryAction: () => void;
  onSecondaryAction?: () => void;
  primaryLabel: string;
  secondaryLabel?: string;
}

export function KioskExitResultView({
  variant,
  title,
  message,
  onPrimaryAction,
  onSecondaryAction,
  primaryLabel,
  secondaryLabel,
}: KioskExitResultViewProps): React.JSX.Element {
  const accentClass =
    variant === 'expired'
      ? 'from-amber-600 to-orange-900'
      : variant === 'failed'
        ? 'from-rose-700 to-red-950'
        : 'from-slate-800 to-slate-950';

  return (
    <div className={`flex min-h-screen items-center justify-center bg-gradient-to-br ${accentClass} p-4 text-white`}>
      <div className="w-full max-w-xl space-y-6 rounded-3xl border border-white/10 bg-black/25 p-6 text-center shadow-2xl backdrop-blur">
        <h1 className="text-4xl font-bold">{title}</h1>
        <p className="text-lg text-white/85">{message}</p>

        <button
          onClick={onPrimaryAction}
          className="w-full rounded-2xl bg-white px-5 py-4 text-lg font-semibold text-slate-950 transition hover:bg-slate-100"
        >
          {primaryLabel}
        </button>

        {onSecondaryAction && secondaryLabel ? (
          <button
            onClick={onSecondaryAction}
            className="w-full rounded-2xl border border-white/20 bg-white/5 px-5 py-4 text-lg font-semibold transition hover:bg-white/10"
          >
            {secondaryLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default KioskExitResultView;
