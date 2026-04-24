/**
 * useQrScanner Hook
 * Manages camera stream and QR code detection
 */

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { extractCodeFromQr, isValidTransactionCode } from 'src/lib/qrUtils';
import type { QrScannerResult } from 'src/types/kiosk-exit';

interface UseQrScannerOptions {
  onQrDetected?: (result: QrScannerResult) => void;
  onError?: (error: Error) => void;
}

interface UseQrScannerReturn {
  scannerElementId: string;
  isReady: boolean;
  isLoading: boolean;
  error: Error | null;
  startScanning: () => Promise<void>;
  stopScanning: () => void;
  lastScannedCode: string | null;
  manualQrInput: (rawQrString: string) => boolean;
}

/**
 * Hook for camera access and QR detection.
 * Uses html5-qrcode for real-time QR decoding from camera stream.
 */
export function useQrScanner(options?: UseQrScannerOptions): UseQrScannerReturn {
  const onQrDetected = options?.onQrDetected;
  const onError = options?.onError;
  const scannerElementId = `kiosk-exit-scanner-${useId().replace(/:/g, '')}`;
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const hasDetectedRef = useRef(false);
  const onQrDetectedRef = useRef<UseQrScannerOptions['onQrDetected']>(onQrDetected);
  const onErrorRef = useRef<UseQrScannerOptions['onError']>(onError);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const isScanningRef = useRef(false);

  useEffect(() => {
    onQrDetectedRef.current = onQrDetected;
    onErrorRef.current = onError;
  }, [onError, onQrDetected]);

  const stopScanning = useCallback((): void => {
    isScanningRef.current = false;
    setIsReady(false);
    hasDetectedRef.current = false;

    const scanner = scannerRef.current;
    scannerRef.current = null;

    if (!scanner) {
      return;
    }

    void scanner
      .stop()
      .catch(() => undefined)
      .finally(() => {
        scanner.clear();
      });
  }, []);

  const startScanning = useCallback(async () => {
    if (isReady || isLoading) return;

    setIsLoading(true);
    setError(null);
    hasDetectedRef.current = false;

    try {
      const scanner = new Html5Qrcode(scannerElementId, false);
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          aspectRatio: 4 / 3,
        },
        (decodedText: string) => {
          if (!isScanningRef.current || hasDetectedRef.current) {
            return;
          }

          const result = extractCodeFromQr(decodedText);
          if (result.isValid && result.code && isValidTransactionCode(result.code)) {
            hasDetectedRef.current = true;
            setLastScannedCode(result.code);
            onQrDetectedRef.current?.(result);
            stopScanning();
            return;
          }

          const invalidQrError = new Error('Format QR tidak valid');
          setError(invalidQrError);
          onErrorRef.current?.(invalidQrError);
        },
        () => undefined
      );

      setIsReady(true);
      isScanningRef.current = true;
    } catch (err) {
      const scannerError = err instanceof Error ? err : new Error(String(err));
      setError(scannerError);
      onErrorRef.current?.(scannerError);
      stopScanning();
    } finally {
      setIsLoading(false);
    }
  }, [isReady, isLoading, scannerElementId, stopScanning]);

  /**
   * Simulate QR code detection from input
   * In a real app, you'd use a library like jsQR to detect QR codes from canvas frames
   */
  const manualQrInput = useCallback((rawQrString: string) => {
    const result = extractCodeFromQr(rawQrString);

    if (result.isValid && result.code && isValidTransactionCode(result.code)) {
      setLastScannedCode(result.code);
      onQrDetectedRef.current?.(result);
      return true;
    }

    const error = new Error('Invalid QR code format');
    setError(error);
    onErrorRef.current?.(error);
    return false;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, [stopScanning]);

  return {
    scannerElementId,
    isReady,
    isLoading,
    error,
    startScanning,
    stopScanning,
    lastScannedCode,
    manualQrInput,
  };
}

export default useQrScanner;
