import type React from 'react';
import { Icon } from '@iconify/react';
import { Badge } from 'src/components/ui/badge';
import { Button } from 'src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from 'src/components/ui/dialog';
import { Input } from 'src/components/ui/input';
import type { CashierInboxConnectionState, CashierPaymentRequest } from 'src/types/paymentCashier';
import type { Transaction } from 'src/types/transaction';

interface CashierPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: CashierPaymentRequest | null;
  transaction: Transaction | null;
  connectionState: CashierInboxConnectionState;
  cashTendered: string;
  onCashTenderedChange: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isDetailLoading: boolean;
  isSubmitting: boolean;
  isLocked: boolean;
  errorMessage: string | null;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

function getConnectionLabel(state: CashierInboxConnectionState): string {
  switch (state) {
    case 'connecting':
      return 'Menghubungkan';
    case 'listening':
      return 'Tersambung';
    case 'reconnecting':
      return 'Mencoba sambung ulang';
    case 'fallback_polling':
      return 'Polling cadangan';
    case 'error':
      return 'Error';
    default:
      return 'Idle';
  }
}

export function CashierPaymentModal({
  open,
  onOpenChange,
  request,
  transaction,
  connectionState,
  cashTendered,
  onCashTenderedChange,
  onSubmit,
  onCancel,
  isDetailLoading,
  isSubmitting,
  isLocked,
  errorMessage,
}: CashierPaymentModalProps): React.JSX.Element {
  const amount = request?.amount ?? transaction?.calculated_fee ?? 0;
  const changePreview = Number.isFinite(Number(cashTendered))
    ? Math.max(0, Number(cashTendered) - amount)
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Bayar Tunai</DialogTitle>
          <DialogDescription>
            {request ? `Transaksi ${request.transaction_id}` : 'Menunggu request pembayaran tunai'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-3 text-sm">
          <span>Status koneksi</span>
          <Badge variant={connectionState === 'listening' ? 'success' : connectionState === 'fallback_polling' ? 'warning' : 'secondary'}>
            {getConnectionLabel(connectionState)}
          </Badge>
        </div>

        {errorMessage && (
          <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400">
            {errorMessage}
          </div>
        )}

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border p-4">
              <p className="text-xs text-muted-foreground">Kode Transaksi</p>
              <p className="mt-1 font-mono text-sm font-semibold">{transaction?.transaction_code ?? request?.transaction_id ?? '-'}</p>
            </div>
            <div className="rounded-lg border border-border p-4">
              <p className="text-xs text-muted-foreground">Nominal</p>
              <p className="mt-1 text-lg font-bold">{formatCurrency(amount)}</p>
            </div>
          </div>

          {isDetailLoading ? (
            <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              <Icon icon="solar:loading-1-bold" width={18} height={18} className="mr-2 inline animate-spin" />
              Memuat detail transaksi...
            </div>
          ) : transaction ? (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg bg-muted p-4 text-sm">
                <p className="text-xs text-muted-foreground">Status Transaksi</p>
                <p className="mt-1 font-semibold">{transaction.status}</p>
                <p className="mt-2 text-xs text-muted-foreground">Gate keluar</p>
                <p className="mt-1">{transaction.exit_gate_id ?? '-'}</p>
              </div>
              <div className="rounded-lg bg-muted p-4 text-sm">
                <p className="text-xs text-muted-foreground">Perkiraan Kembalian</p>
                <p className="mt-1 text-lg font-bold">{changePreview > 0 ? formatCurrency(changePreview) : formatCurrency(0)}</p>
                <p className="mt-2 text-xs text-muted-foreground">Input uang diterima di atas nominal transaksi.</p>
              </div>
            </div>
          ) : null}

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Uang diterima *</label>
            <Input
              type="number"
              min="0"
              step="1000"
              value={cashTendered}
              onChange={(event) => onCashTenderedChange(event.target.value)}
              placeholder="0"
              disabled={isSubmitting || isLocked}
            />
            <p className="text-xs text-muted-foreground">Setelah sukses, transaksi dikunci agar tidak dobel submit.</p>
          </div>
        </div>

        <DialogFooter className="flex gap-2 sm:justify-end">
          <Button variant="outline" onClick={onCancel} disabled={isSubmitting || isLocked}>
            Batal
          </Button>
          <Button onClick={onSubmit} disabled={isSubmitting || isLocked}>
            {isLocked ? 'Terkunci' : isSubmitting ? 'Memproses...' : 'Bayar Tunai'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
