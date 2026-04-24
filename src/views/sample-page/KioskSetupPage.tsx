import React, { useState, useEffect, useRef } from 'react';
import { Card } from 'src/components/ui/card';
import { Icon } from '@iconify/react';
import { useToast } from 'src/lib/ToastContext';
import { requestPairing } from 'src/lib/pairingApi';
import type { PairingRequest } from 'src/types/pairing';

function KioskSetupPage(): React.JSX.Element {
  const { addToast } = useToast();
  const [pairingRequest, setPairingRequest] = useState<PairingRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(0);
  const [isWaiting, setIsWaiting] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Check if gate_token exists in localStorage
  useEffect(() => {
    const gateToken = localStorage.getItem('gate_token');
    if (gateToken) {
      // Token sudah ada, redirect ke dashboard
      window.location.href = '/parkirwok/dashboard';
    }
  }, []);

  // Cleanup SSE on unmount
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!pairingRequest || countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown(countdown - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, pairingRequest]);

  // Set countdown when pairing request is received
  useEffect(() => {
    if (!pairingRequest) return;

    const expiresAt = new Date(pairingRequest.expires_at).getTime();
    const now = new Date().getTime();
    const diff = Math.floor((expiresAt - now) / 1000);

    if (diff > 0) {
      setCountdown(diff);
    }
  }, [pairingRequest]);

  const handleRequestPairing = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await requestPairing();
      setPairingRequest(result);
      setIsWaiting(true);
      setupSSEListener(result.code);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat kode pairing');
    } finally {
      setIsLoading(false);
    }
  };

  const setupSSEListener = (code: string): void => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL || 'https://api.glennprojct.me';
    const source = new EventSource(`${apiUrl}/api/v1/gate/pairing/${code}/listen`);
    eventSourceRef.current = source;

    source.addEventListener('confirmed', (event) => {
      try {
        // Close connection IMMEDIATELY as first command
        source.close();
        eventSourceRef.current = null;

        const data = JSON.parse(event.data);
        if (data.token) {
          localStorage.setItem('gate_token', data.token);

          // Decode JWT to extract gate_id
          try {
            const base64Url = data.token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
              atob(base64)
                .split('')
                .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
                .join('')
            );
            const payload = JSON.parse(jsonPayload);
            console.log('JWT Payload:', payload);

            // Store gate_id as gate_ids array
            if (payload.gate_id) {
              localStorage.setItem('gate_ids', JSON.stringify([payload.gate_id]));
              console.log('Saved gate_ids:', [payload.gate_id]);
            } else {
              console.warn('No gate_id found in JWT payload');
            }
          } catch (decodeErr) {
            console.error('Error decoding JWT:', decodeErr);
          }

          // Show success toast
          addToast({
            variant: 'success',
            title: 'Koneksi Berhasil!',
            description: 'Selamat Datang! Gate siap digunakan',
            duration: 6000,
          });

          // Redirect ke dashboard setelah 1 detik
          setTimeout(() => {
            window.location.href = '/parkirwok/dashboard';
          }, 1000);
        }
      } catch (err) {
        console.error('Error parsing SSE data:', err);
      }
    });

    source.addEventListener('error', () => {
      if (source.readyState === EventSource.CLOSED) {
        source.close();
        eventSourceRef.current = null;
      }
    });
  };

  const formatCountdown = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {!pairingRequest ? (
          <Card className="p-8 bg-white/10 backdrop-blur border-white/20 text-white">
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center">
                  <Icon icon="solar:settings-linear" width={32} height={32} className="text-blue-400" />
                </div>
              </div>

              <div>
                <h1 className="text-3xl font-bold mb-2">Parkirwok Setup</h1>
                <p className="text-sm text-gray-300">
                  Mulai pairing parkirwok dengan admin untuk mengaktifkan gate
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-md bg-red-500/20 border border-red-500/50">
                  <p className="text-sm text-red-200">{error}</p>
                </div>
              )}

              <button
                onClick={handleRequestPairing}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Icon icon="solar:loading-1-bold" width={20} height={20} className="animate-spin" />
                    Membuat Kode...
                  </>
                ) : (
                  <>
                    <Icon icon="solar:qr-code-linear" width={20} height={20} />
                    Generate Kode Pairing
                  </>
                )}
              </button>
            </div>
          </Card>
        ) : (
          <Card className="p-8 bg-white/10 backdrop-blur border-white/20 text-white">
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <p className="text-sm text-gray-300">Kode Pairing:</p>
                <div className="rounded-lg border border-white/20 bg-slate-950/60 px-4 py-5">
                  <p className="text-5xl font-bold font-mono tracking-widest text-blue-400">
                    {pairingRequest.code}
                  </p>
                </div>
              </div>

              {/* Countdown */}
              <div>
                <p className="text-sm text-gray-300">Kadaluarsa dalam:</p>
                <p className="text-3xl font-semibold text-orange-400">{formatCountdown(countdown)}</p>
              </div>

              {/* Waiting State */}
              {isWaiting && (
                <div className="space-y-3">
                  <div className="flex justify-center">
                    <div className="relative w-12 h-12">
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 animate-spin"></div>
                      <div className="absolute inset-1 rounded-full bg-slate-800"></div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300">Menunggu konfirmasi admin...</p>
                </div>
              )}

              <p className="text-xs text-gray-400">
                Buka aplikasi admin dan masukkan kode ini untuk mengaktifkan gate ini
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

export default KioskSetupPage;
