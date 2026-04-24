import type React from 'react';
import { useEffect } from 'react';
import { useExitFlow } from 'src/hooks/useExitFlow';
import { KioskExitCashierWaitingView } from './KioskExitCashierWaitingView';
import { KioskExitIdentifyingView } from './KioskExitIdentifyingView';
import { KioskExitIdleView } from './KioskExitIdleView';
import { KioskExitPaymentSummaryView } from './KioskExitPaymentSummaryView';
import { KioskExitQrisDisplayView } from './KioskExitQrisDisplayView';
import { KioskExitResultView } from './KioskExitResultView';
import { KioskExitSuccessView } from './KioskExitSuccessView';

interface KioskExitContainerProps {
  exitGateId: string;
  onError?: (error: Error) => void;
}

export function KioskExitContainer({ exitGateId, onError }: KioskExitContainerProps): React.JSX.Element {
  const flow = useExitFlow({ exitGateId });

  useEffect(() => {
    if (flow.lastError) {
      onError?.(new Error(flow.lastError.message));
    }
  }, [flow.lastError, onError]);

  switch (flow.currentState) {
    case 'idle':
      return <KioskExitIdleView onQrScanned={flow.submitQrCode} onError={onError} />;

    case 'looking_up_transaction':
      return (
        <KioskExitIdentifyingView
          title="Mencari transaksi"
          message="Kode tiket sedang dicek ke server gate."
        />
      );

    case 'transaction_found':
      return (
        <KioskExitIdentifyingView
          title="Transaksi ditemukan"
          message="Menyiapkan opsi pembayaran untuk transaksi aktif."
        />
      );

    case 'recording_exit':
      return (
        <KioskExitIdentifyingView
          title="Mencatat kendaraan keluar"
          message="Status transaksi sedang diubah ke menunggu pembayaran."
        />
      );

    case 'creating_qris':
      return (
        <KioskExitIdentifyingView
          title="Membuat QRIS"
          message="Mohon tunggu, kode pembayaran sedang dibuat."
        />
      );

    case 'payment_selection':
      if (!flow.context.activeTransaction) {
        return <KioskExitIdleView onQrScanned={flow.submitQrCode} onError={onError} />;
      }

      return (
        <KioskExitPaymentSummaryView
          transaction={flow.context.activeTransaction}
          cashierStatus={flow.context.cashierStatus}
          cashierMode={flow.context.cashierMode}
          onPayClick={flow.initiatePayment}
          onCashClick={flow.chooseCashPayment}
        />
      );

    case 'waiting_qris_payment':
      if (!flow.context.activePayment?.qris_image_url) {
        return (
          <KioskExitResultView
            variant="error"
            title="QRIS tidak tersedia"
            message="Sesi pembayaran tidak punya QR yang bisa ditampilkan."
            onPrimaryAction={flow.backToPaymentSelection}
            primaryLabel="Kembali ke pembayaran"
          />
        );
      }

      return (
        <KioskExitQrisDisplayView
          qrisImageUrl={flow.context.activePayment.qris_image_url}
          amount={flow.context.activePayment.amount}
          countdownSeconds={flow.context.countdownSeconds}
          error={flow.context.errorMessage}
          onRefresh={flow.retryQris}
          onChangeMethod={flow.backToPaymentSelection}
        />
      );

    case 'waiting_cashier':
      return (
        <KioskExitCashierWaitingView
          cashierStatus={flow.context.cashierStatus}
          notificationSent={flow.context.cashierNotificationSent}
          onBack={flow.backToPaymentSelection}
        />
      );

    case 'cashier_confirmed':
      return (
        <KioskExitIdentifyingView
          title="Kasir mengonfirmasi pembayaran"
          message="Menyiapkan penyelesaian transaksi dan pembukaan gate."
        />
      );

    case 'cancelled':
      return (
        <KioskExitResultView
          variant="failed"
          title="Pembayaran dibatalkan"
          message={flow.context.errorMessage ?? 'Silakan pilih metode pembayaran lain.'}
          onPrimaryAction={flow.backToPaymentSelection}
          primaryLabel="Kembali ke pilihan pembayaran"
        />
      );

    case 'timeout':
      return (
        <KioskExitResultView
          variant="error"
          title="Kasir tidak merespons"
          message={flow.context.errorMessage ?? 'Silakan coba lagi atau gunakan QRIS.'}
          onPrimaryAction={flow.backToPaymentSelection}
          primaryLabel="Kembali ke pilihan pembayaran"
        />
      );

    case 'payment_failed':
      return (
        <KioskExitResultView
          variant="failed"
          title="Pembayaran gagal"
          message={flow.context.errorMessage ?? 'Silakan coba QRIS lagi atau pindah ke kasir.'}
          onPrimaryAction={flow.retryQris}
          primaryLabel="Coba QRIS lagi"
          onSecondaryAction={flow.backToPaymentSelection}
          secondaryLabel="Ganti metode bayar"
        />
      );

    case 'expired':
      return (
        <KioskExitResultView
          variant="expired"
          title="QRIS kedaluwarsa"
          message={flow.context.errorMessage ?? 'Buat QRIS baru atau gunakan pembayaran tunai.'}
          onPrimaryAction={flow.retryQris}
          primaryLabel="Buat QRIS baru"
          onSecondaryAction={flow.backToPaymentSelection}
          secondaryLabel="Ganti metode bayar"
        />
      );

    case 'payment_success':
      return (
        <KioskExitSuccessView
          countdownSeconds={8}
          onCountdownComplete={flow.resetFlow}
        />
      );

    case 'error':
      return (
        <KioskExitResultView
          variant="error"
          title="Proses exit gagal"
          message={flow.context.errorMessage ?? 'Terjadi kesalahan operasional.'}
          onPrimaryAction={flow.resetFlow}
          primaryLabel="Transaksi baru"
        />
      );

    default:
      return <KioskExitIdleView onQrScanned={flow.submitQrCode} onError={onError} />;
  }
}

export default KioskExitContainer;
