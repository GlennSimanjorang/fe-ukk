import React, { useState, useEffect } from 'react';
import { Button } from 'src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from 'src/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/ui/select';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';
import { Icon } from '@iconify/react';
import { useToast } from 'src/lib/ToastContext';
import { getPairingStatus, confirmPairing } from 'src/lib/pairingApi';
import type { PairingStatus, PairingConfirmResponse } from 'src/types/pairing';
import type { Gate } from 'src/types/gate';

interface PairingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gates: Gate[];
  selectedZoneId: string;
  initialCode?: string;
}

type PairingStep = 'input' | 'confirm' | 'success';

export function PairingModal({ open, onOpenChange, gates, selectedZoneId, initialCode }: PairingModalProps): React.JSX.Element {
  const { addToast } = useToast();
  const [step, setStep] = useState<PairingStep>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Input Code
  const [pairingCode, setPairingCode] = useState<string>('');
  const [pairingStatus, setPairingStatus] = useState<PairingStatus | null>(null);

  // Step 2: Confirm
  const [selectedGateId, setSelectedGateId] = useState<string>('');

  // Step 3: Success
  const [confirmResponse, setConfirmResponse] = useState<PairingConfirmResponse | null>(null);

  // Handle initialCode from URL deep-link
  useEffect(() => {
    if (initialCode && open) {
      setPairingCode(initialCode);
      handleCheckCode(initialCode);
    }
  }, [initialCode, open]);

  const handleCheckCode = async (code: string): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const status = await getPairingStatus(code);
      setPairingStatus(status);

      if (status.status === 'confirmed') {
        setError('Kode ini sudah dikonfirmasi');
        setStep('input');
      } else if (status.is_expired) {
        setError('Kode pairing sudah expired');
        setStep('input');
      } else {
        // status === 'pending' - ready to confirm
        setStep('confirm');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal cek status pairing');
      setStep('input');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmPairing = async () => {
    if (!pairingCode || !selectedGateId) {
      setError('Pilih gate terlebih dahulu');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const result = await confirmPairing(pairingCode, { gate_id: selectedGateId });
      setConfirmResponse(result);
      setStep('success');

      // Show success toast with gate name
      const gateName = result.gate.name;
      addToast({
        variant: 'success',
        title: `Kiosk '${gateName}' Berhasil Aktif!`,
        description: 'Gate telah diaktifkan dan siap digunakan',
        duration: 6000,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal konfirmasi pairing');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state
    setStep('input');
    setPairingCode('');
    setPairingStatus(null);
    setSelectedGateId('');
    setConfirmResponse(null);
    setError(null);
  };

  // Filter gates by selected zone
  const zoneGates = gates.filter((g) => g.zone_id === selectedZoneId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Konfirmasi Pairing Kiosk</DialogTitle>
        </DialogHeader>

        {error && (
          <div className="p-3 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Step 1: Input Code */}
        {step === 'input' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pairing-code">Kode Pairing (6 digit)</Label>
              <Input
                id="pairing-code"
                placeholder="Contoh: ABC123"
                value={pairingCode}
                onChange={(e) => setPairingCode(e.target.value.toUpperCase())}
                maxLength={6}
                disabled={isLoading}
                className="text-center text-lg font-mono tracking-widest"
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Masukkan kode 6 digit dari QR code atau screen kiosk
            </p>

            <Button
              onClick={() => handleCheckCode(pairingCode)}
              disabled={isLoading || !pairingCode || pairingCode.length !== 6}
              className="w-full"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Icon icon="solar:loading-1-bold" width={20} height={20} className="animate-spin" />
                  Mengecek...
                </>
              ) : (
                <>
                  <Icon icon="solar:check-linear" width={20} height={20} />
                  Cek Kode
                </>
              )}
            </Button>
          </div>
        )}

        {/* Step 2: Confirm with Gate Selection */}
        {step === 'confirm' && pairingStatus && (
          <div className="space-y-4">
            {/* Pairing Info */}
            <div className="space-y-2 p-3 rounded-lg bg-muted">
              <div>
                <p className="text-xs text-muted-foreground">Kode Pairing</p>
                <p className="font-mono font-semibold">{pairingStatus.code}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">IP Address Kiosk</p>
                <p className="text-sm">{pairingStatus.ip_address}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Waktu Request</p>
                <p className="text-sm">{new Date(pairingStatus.created_at).toLocaleString('id-ID')}</p>
              </div>
            </div>

            {/* Gate Selection */}
            <div className="space-y-2">
              <Label htmlFor="gate-select">Pilih Gate</Label>
              <Select value={selectedGateId} onValueChange={setSelectedGateId}>
                <SelectTrigger id="gate-select">
                  <SelectValue placeholder="Pilih gate untuk pairing..." />
                </SelectTrigger>
                <SelectContent>
                  {zoneGates.map((gate) => (
                    <SelectItem key={gate.id} value={gate.id}>
                      {gate.name} ({gate.gate_type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => setStep('input')}
                variant="outline"
                disabled={isLoading}
                className="flex-1"
              >
                Kembali
              </Button>
              <Button
                onClick={handleConfirmPairing}
                disabled={isLoading || !selectedGateId}
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <Icon icon="solar:loading-1-bold" width={20} height={20} className="animate-spin" />
                    Konfirmasi...
                  </>
                ) : (
                  <>
                    <Icon icon="solar:check-circle-bold" width={20} height={20} />
                    Konfirmasi
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 'success' && confirmResponse && (
          <div className="space-y-4">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <Icon icon="solar:check-circle-bold" width={32} height={32} className="text-green-600 dark:text-green-400" />
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg">Pairing Berhasil!</h3>
                <p className="text-sm text-muted-foreground">Kiosk telah dikonfirmasi dengan gate</p>
              </div>

              <div className="space-y-2 p-3 rounded-lg bg-muted">
                <div>
                  <p className="text-xs text-muted-foreground">Gate</p>
                  <p className="font-semibold">{confirmResponse.gate.name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tipe</p>
                  <p className="text-sm capitalize">{confirmResponse.gate.gate_type}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Gate JWT</p>
                  <p className="text-xs font-mono break-all text-muted-foreground">
                    {confirmResponse.gate_jwt.substring(0, 30)}...
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button onClick={handleClose} className="w-full">
                Tutup
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

