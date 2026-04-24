/**
 * KioskExit - IdleView Component
 * Displays camera viewfinder with scan instruction
 */

import type React from 'react';
import { useEffect, useRef } from 'react';
import { useQrScanner } from 'src/hooks/useQrScanner';
import type { QrScannerResult } from 'src/types/kiosk-exit';

interface IdleViewProps {
  onQrScanned: (qrCode: string) => void;
  onError?: (error: Error) => void;
}

export function KioskExitIdleView({ onQrScanned, onError }: IdleViewProps): React.JSX.Element {
  const scanner = useQrScanner({
    onQrDetected: (result: QrScannerResult) => {
      if (result.code) {
        onQrScanned(result.code);
      }
    },
    onError,
  });

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void scanner.startScanning();
  }, [scanner.startScanning]);

  const handleManualInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const target = e.currentTarget;
      const rawValue = target.value.trim();
      if (rawValue) {
        const accepted = scanner.manualQrInput(rawValue);
        if (accepted) {
          target.value = '';
        }
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-900 px-4 py-6 text-white">
      {/* Camera View */}
      <div className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-lg bg-black">
        <div
          id={scanner.scannerElementId}
          className="h-full w-full [&_canvas]:h-full [&_canvas]:w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
        />

        {/* Loading Overlay */}
        {scanner.isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-500 border-t-white" />
              <span className="text-sm">Mengakses Kamera...</span>
            </div>
          </div>
        )}

        {/* Error Overlay */}
        {scanner.error && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-900/80">
            <div className="text-center">
              <p className="text-sm font-semibold">{scanner.error.message}</p>
            </div>
          </div>
        )}

      </div>

      {/* Instruction Text */}
      <div className="mt-5 text-center">
        <h1 className="text-2xl font-bold">Scan Tiket Anda</h1>
        <p className="mt-2 text-gray-400">
          Arahkan QR code tiket ke dalam area pemindaian
        </p>
      </div>

      {/* Manual Input (Fallback) */}
      <div className="mt-7 w-full max-w-md">
        <label className="mb-2 block text-sm font-medium">
          Atau masukkan kode manual:
        </label>
        <input
          ref={inputRef}
          type="text"
          placeholder="Paste kode QR di sini..."
          onKeyDown={handleManualInput}
          className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-2 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
        />
      </div>
    </div>
  );
}

export default KioskExitIdleView;
