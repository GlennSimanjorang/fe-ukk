import type React from 'react';
import { useEffect, useState } from 'react';
import { Card } from 'src/components/ui/card';
import { Icon } from '@iconify/react';
import { useToast } from 'src/lib/ToastContext';
import { getGateSession } from 'src/lib/gateSession';
import { KioskExitContainer } from 'src/views/KioskExitContainer';

function KioskExitPage(): React.JSX.Element {
  const { addToast } = useToast();
  const [isReady, setIsReady] = useState(false);
  const [exitGateId, setExitGateId] = useState<string | null>(null);

  useEffect(() => {
    const session = getGateSession();
    if (!session) {
      setExitGateId(null);
      setIsReady(true);
      return;
    }

    if (session.gate_type === 'entry' || session.gate_name.includes('Masuk')) {
      window.location.href = '/parkirwok/entry';
      return;
    }

    setExitGateId(session.gate_id);
    setIsReady(true);
  }, []);

  if (!isReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-slate-700 border-t-cyan-400" />
      </div>
    );
  }

  if (!exitGateId) {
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

  return (
    <KioskExitContainer
      exitGateId={exitGateId}
      onError={(error) => {
        addToast({
          variant: 'error',
          title: 'Exit gate error',
          description: error.message,
          duration: 3500,
        });
      }}
    />
  );
}

export default KioskExitPage;
