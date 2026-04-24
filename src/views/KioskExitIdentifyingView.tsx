import type React from 'react';

interface KioskExitIdentifyingViewProps {
  title?: string;
  message?: string;
}

export function KioskExitIdentifyingView({
  title = 'Mengidentifikasi Tiket',
  message = 'Mohon tunggu sebentar...',
}: KioskExitIdentifyingViewProps): React.JSX.Element {
  return (
    <div className="flex h-screen flex-col items-center justify-center bg-gray-900 text-white">
      <div className="flex flex-col items-center gap-6">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-gray-600 border-t-blue-500" />
        <div className="text-center">
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-3 text-gray-400">{message}</p>
        </div>
        <div className="w-64 overflow-hidden rounded-full bg-gray-700">
          <div className="h-1 w-full animate-pulse bg-blue-500" />
        </div>
      </div>
    </div>
  );
}

export default KioskExitIdentifyingView;
