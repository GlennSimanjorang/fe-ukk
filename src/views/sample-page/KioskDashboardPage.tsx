import React, { useEffect, useState } from 'react';
import { Card } from 'src/components/ui/card';
import { Icon } from '@iconify/react';

interface JWTPayload {
  gate_id: string;
  gate_name: string;
  gate_type: 'entry' | 'exit';
  zone_id: string;
}

function KioskDashboardPage(): React.JSX.Element {
  const [gateToken, setGateToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('gate_token');
    if (!token) {
      // No token, redirect to setup
      window.location.href = '/parkirwok/setup';
      return;
    }
    setGateToken(token);

    // Decode JWT and auto-redirect based on gate_name
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join('')
      );
      const payload = JSON.parse(jsonPayload) as JWTPayload;

      // Auto-redirect based on gate_name
      if (payload.gate_name.includes('Masuk')) {
        window.location.href = '/parkirwok/entry';
      } else if (payload.gate_name.includes('Keluar')) {
        window.location.href = '/parkirwok/exit';
      } else {
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Error decoding JWT:', err);
      setIsLoading(false);
    }
  }, []);

  const handleLogout = (): void => {
    localStorage.removeItem('gate_token');
    window.location.href = '/parkirwok/setup';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="p-8 bg-white/10 backdrop-blur border-white/20 text-white">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <Icon icon="solar:check-circle-bold" width={32} height={32} className="text-green-400" />
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-bold mb-2">Parkirwok Aktif</h1>
              <p className="text-sm text-gray-300">Gate berhasil dipasangkan dan siap digunakan</p>
            </div>

            <div className="p-4 rounded-md bg-slate-700/50 border border-slate-600">
              <p className="text-xs text-gray-400 mb-2">Token:</p>
              <p className="text-xs font-mono text-gray-300 break-all">{gateToken?.substring(0, 50)}...</p>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => (window.location.href = '/parkirwok/entry')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Icon icon="solar:enter-linear" width={20} height={20} />
                Mulai Mode Entry
              </button>

              <button
                onClick={() => (window.location.href = '/parkirwok/exit')}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Icon icon="solar:exit-linear" width={20} height={20} />
                Mode Exit
              </button>

              <button
                onClick={handleLogout}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Icon icon="solar:logout-2-linear" width={20} height={20} />
                Logout
              </button>
            </div>

            <p className="text-xs text-gray-400">
              Gate system siap untuk digunakan. Hubungi admin untuk bantuan lebih lanjut.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default KioskDashboardPage;
