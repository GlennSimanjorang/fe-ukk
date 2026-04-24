import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';

interface CameraComponentProps {
  onSnapshot?: (dataUrl: string) => void;
  onError?: (error: string) => void;
  disabled?: boolean;
}

function CameraComponent({ onSnapshot, onError, disabled }: CameraComponentProps): React.JSX.Element {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const initCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
          setIsReady(true);
          setError(null);
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Gagal mengakses kamera';
        setError(errorMsg);
        onError?.(errorMsg);
      }
    };

    if (!disabled) {
      initCamera();
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [disabled, onError]);

  const handleSnapshot = () => {
    if (!videoRef.current || !canvasRef.current || !isReady) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;

    ctx.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.9);

    onSnapshot?.(dataUrl);
  };

  if (error) {
    return (
      <div className="w-full aspect-video bg-slate-900 rounded-lg border-2 border-red-500 flex items-center justify-center p-4">
        <div className="text-center">
          <Icon icon="solar:camera-bold" width={40} height={40} className="text-red-400 mx-auto mb-2" />
          <p className="text-red-300 text-sm">{error}</p>
          <p className="text-gray-400 text-xs mt-2">Pastikan browser memiliki izin akses kamera</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* Video Stream */}
      <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden border-2 border-gray-700">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Status Indicator */}
        {isReady && (
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-green-900/80 px-3 py-1 rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-green-300 text-xs">Live</span>
          </div>
        )}
      </div>

      {/* Snapshot Button */}
      <button
        onClick={handleSnapshot}
        disabled={!isReady || disabled}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold py-4 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-lg"
      >
        <Icon icon="solar:camera-add-bold" width={24} height={24} />
        Ambil Foto
      </button>

      {/* Hidden Canvas */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

export default CameraComponent;
