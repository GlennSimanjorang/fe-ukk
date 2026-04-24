/**
 * KioskExit - SuccessView Component
 * Shows success animation and countdown before reset
 */

import type React from 'react';
import { useEffect, useState } from 'react';

interface SuccessViewProps {
  onCountdownComplete?: () => void;
  countdownSeconds?: number;
}

export function KioskExitSuccessView({
  onCountdownComplete,
  countdownSeconds = 5,
}: SuccessViewProps): React.JSX.Element {
  const [countdown, setCountdown] = useState(countdownSeconds);

  useEffect(() => {
    if (countdown <= 0) {
      onCountdownComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, onCountdownComplete]);

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-gradient-to-b from-green-600 to-green-900 text-white">
      <div className="flex flex-col items-center gap-8">
        {/* Success Icon Animation */}
        <div className="relative h-32 w-32">
          {/* Outer circle */}
          <div className="absolute inset-0 animate-pulse rounded-full bg-green-400/30" />
          
          {/* Circle with checkmark */}
          <div className="absolute inset-0 flex items-center justify-center rounded-full border-4 border-green-200">
            <svg
              className="h-16 w-16 text-white"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>

        {/* Success Message */}
        <div className="text-center">
          <h1 className="text-4xl font-bold">Pembayaran Berhasil!</h1>
          <p className="mt-3 text-xl text-green-100">
            Palang parkir akan membuka otomatis
          </p>
        </div>

        {/* Countdown */}
        <div className="flex flex-col items-center gap-2">
          <p className="text-gray-100">Kembali ke menu dalam</p>
          <div className="flex items-center justify-center gap-2">
            <div className="relative h-16 w-16">
              <svg className="absolute inset-0 -rotate-90 transform" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.2)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={`${(countdown / countdownSeconds) * 283} 283`}
                  className="transition-all duration-1000"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold">
                {countdown}
              </span>
            </div>
          </div>
        </div>

        {/* Info message */}
        <div className="rounded-lg bg-white/10 px-6 py-3 text-center backdrop-blur-sm">
          <p className="text-sm text-green-100">
            ✓ Terima kasih telah menggunakan layanan parkir kami
          </p>
        </div>
      </div>
    </div>
  );
}

export default KioskExitSuccessView;
