import React, { JSX, useState } from 'react';
import { Card } from 'src/components/ui/card';
import { Icon } from '@iconify/react';
import { useToast } from 'src/lib/ToastContext';
import apiClient from 'src/lib/apiClient';
import CameraComponent from './CameraComponent';

interface EntryResponse {
  success: boolean;
  data: {
    id: string;
    transaction_code: string;
    entry_qr_code: string;
    entry_qr_code_image: string;
    entry_at: string;
  };
}

interface JWTPayload {
  gate_id: string;
  gate_name: string;
  gate_type: 'entry' | 'exit';
  zone_id: string;
}

function KioskEntryPage(): JSX.Element {
  const { addToast } = useToast();
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [transactionCode, setTransactionCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successTimer, setSuccessTimer] = useState(0);
  const [gateInfo, setGateInfo] = useState<JWTPayload | null>(null);

  const gateToken = localStorage.getItem('gate_token');

  // Decode JWT on mount
  React.useEffect(() => {
    if (!gateToken) return;

    try {
      const base64Url = gateToken.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join('')
      );
      const payload = JSON.parse(jsonPayload) as JWTPayload;
      setGateInfo(payload);

      // Auto-redirect based on gate_name
      if (payload.gate_name.includes('Keluar')) {
        window.location.href = '/kiosk/exit';
      }
    } catch (err) {
      console.error('Error decoding JWT:', err);
    }
  }, [gateToken]);

  if (!gateToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <Card className="p-8 bg-white/10 backdrop-blur border-white/20 text-white max-w-md">
          <div className="text-center space-y-4">
            <Icon icon="solar:alert-circle-bold" width={40} height={40} className="text-red-400 mx-auto" />
            <h1 className="text-xl font-bold">Tidak Terautentikasi</h1>
            <p className="text-sm text-gray-300">Silakan setup kiosk terlebih dahulu</p>
            <button
              onClick={() => (window.location.href = '/parkirwok/setup')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg"
            >
              Setup Parkirwok
            </button>
          </div>
        </Card>
      </div>
    );
  }

  const handleSnapshot = async (dataUrl: string) => {
    if (!gateInfo) {
      setErrorMsg('Gate info tidak ditemukan');
      setState('error');
      return;
    }

    setState('loading');
    setErrorMsg(null);

    try {
      // Convert data URL to Blob
      const blob = await fetch(dataUrl).then((res) => res.blob());
      const formData = new FormData();
      formData.append('entry_gate_id', gateInfo.gate_id);
      formData.append('entry_method', 'qr');
      formData.append('photo', blob, 'entry.jpg');

      // Debug log
      console.log('📸 Entry Request Debug:');
      console.log('- Endpoint: POST /transactions/entry');
      console.log('- Gate ID:', gateInfo.gate_id);
      console.log('- Entry Method:', 'qr');
      console.log('- Photo:', blob);
      console.log('- Authorization Header:', `Bearer ${gateToken}`);

      const response = await apiClient.post<EntryResponse>(
        '/gate/transactions/entry',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('✅ Entry Response:', response.data);

      if (response.data.data.entry_qr_code_image) {
        setQrCode(response.data.data.entry_qr_code_image);
        setTransactionCode(response.data.data.transaction_code);
        setState('success');
        setSuccessTimer(10);

        addToast({
          variant: 'success',
          title: 'Kendaraan Berhasil Masuk!',
          description: 'Silakan foto QR Code di layar',
          duration: 3000,
        });
      } else {
        throw new Error('QR Code tidak diterima dari server');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses entry';
      setErrorMsg(msg);
      setState('error');

      addToast({
        variant: 'error',
        title: 'Error',
        description: msg,
        duration: 5000,
      });
    }
  };

  // Auto-close after 10 seconds
  React.useEffect(() => {
    if (successTimer <= 0) return;

    const timer = setTimeout(() => {
      setSuccessTimer(successTimer - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [successTimer]);

  React.useEffect(() => {
    if (successTimer === 0 && state === 'success') {
      setState('idle');
      setQrCode(null);
      setTransactionCode(null);
    }
  }, [successTimer, state]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="p-8 bg-white/10 backdrop-blur border-white/20 text-white">
          {state === 'success' && qrCode ? (
            /* Success State - QR Display */
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Icon icon="solar:check-circle-bold" width={32} height={32} className="text-green-400" />
                </div>
              </div>

              <div>
                <h1 className="text-3xl font-bold mb-2">Kendaraan Berhasil Masuk!</h1>
                <p className="text-sm text-gray-300">Kode: {transactionCode}</p>
              </div>

              {/* QR Display */}
              <div className="bg-white p-6 rounded-lg">
                <img src={qrCode} alt="QR Code" className="w-64 h-64 mx-auto" />
              </div>

              <div className="space-y-2">
                <p className="text-lg font-semibold text-blue-300">SILAKAN FOTO QR INI DENGAN HP ANDA</p>
                <p className="text-sm text-gray-400">Untuk keluar, tunjukkan foto QR ini ke kiosk exit</p>
              </div>

              {/* Auto-close counter */}
              <div className="p-4 bg-slate-700/50 rounded-lg border border-slate-600">
                <p className="text-sm text-gray-300">Halaman akan reset dalam {successTimer} detik...</p>
              </div>

              <button
                onClick={() => {
                  setState('idle');
                  setQrCode(null);
                  setTransactionCode(null);
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Icon icon="solar:redo-linear" width={20} height={20} />
                Selesai / Kendaraan Lain
              </button>
            </div>
          ) : (
            /* Idle/Loading/Error State - Camera */
            <div className="space-y-6">
              {/* Gate Info Header */}
              {gateInfo && (
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">Gate Aktif</p>
                      <h2 className="text-lg font-bold text-white">{gateInfo.gate_name}</h2>
                      <p className="text-xs text-gray-400 mt-1">ID: {gateInfo.gate_id}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                      <span className="text-xs text-green-400 font-semibold">Online</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="text-center">
                <h1 className="text-3xl font-bold mb-2">Parkirwok Entry - Masuk Kendaraan</h1>
                <p className="text-sm text-gray-300">Arahkan kamera ke kendaraan, lalu tekan "Ambil Foto"</p>
              </div>

              {state === 'error' && errorMsg && (
                <div className="p-4 rounded-lg bg-red-500/20 border border-red-500/50">
                  <p className="text-sm text-red-300">{errorMsg}</p>
                </div>
              )}

              <CameraComponent
                onSnapshot={handleSnapshot}
                disabled={state === 'loading'}
                onError={(err) => {
                  setErrorMsg(err);
                  setState('error');
                }}
              />

              {state === 'loading' && (
                <div className="p-4 rounded-lg bg-blue-500/20 border border-blue-500/50 text-center">
                  <Icon icon="solar:loading-1-bold" width={20} height={20} className="animate-spin mx-auto mb-2" />
                  <p className="text-sm text-blue-300">Memproses foto...</p>
                </div>
              )}

              <button
                onClick={() => {
                  localStorage.removeItem('gate_token');
                  localStorage.removeItem('zone_id');
                  localStorage.removeItem('gate_ids');
                  window.location.href = '/parkirwok/setup';
                }}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default KioskEntryPage;
