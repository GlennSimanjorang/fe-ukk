import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Icon } from '@iconify/react';

interface QrScannerProps {
  onScan: (result: string) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}

function QrScanner({ onScan, onError, disabled }: QrScannerProps): React.JSX.Element {
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (disabled) return;

    const scanner = new Html5QrcodeScanner(
      'qr-scanner-container',
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1,
        supportedScanTypes: [0],
        rememberLastUsedCamera: true,
        showTorchButtonIfSupported: true,
      },
      /* verbose= */ false
    );

    const onScanSuccess = (decodedText: string) => {
      // Extract transaction code from QR data
      // QR might contain full data or just code
      const code = decodedText.includes('|') ? decodedText.split('|')[0] : decodedText;
      onScan(code);
      
      // Try to stop scanner after successful scan
      try {
        if (scannerRef.current && typeof (scannerRef.current as any).stop === 'function') {
          (scannerRef.current as any).stop().catch(() => {
            // Already stopped
          });
        }
      } catch (err) {
        console.log('Could not stop scanner:', err);
      }
    };

    const onScanFailure = (_scanError: unknown) => {
      // Don't log every failed attempt - it's too noisy
      // Only log if it's an actual error, not just "QR not found"
    };

    scanner.render(onScanSuccess, onScanFailure);
    scannerRef.current = scanner;
    setIsScanning(true);
    onError?.('');

    return () => {
      if (scannerRef.current) {
        try {
          if (typeof (scannerRef.current as any).stop === 'function') {
            (scannerRef.current as any).stop().catch(() => {
              // Already stopped
            });
          }
        } catch (err) {
          console.log('Could not stop scanner on cleanup:', err);
        }
      }
    };
  }, [disabled, onScan]);

  return (
    <div className="w-full space-y-4">
      <div className="rounded-lg overflow-hidden border-2 border-gray-700 bg-black">
        <div id="qr-scanner-container" className="w-full" />
      </div>

      {isScanning && (
        <div className="p-3 rounded-lg bg-blue-500/20 border border-blue-500/50 flex items-center gap-2">
          <Icon icon="solar:loading-1-bold" width={16} height={16} className="animate-spin text-blue-400" />
          <span className="text-sm text-blue-300">Membaca QR Code... Arahkan kamera ke QR</span>
        </div>
      )}
    </div>
  );
}

export default QrScanner;
