/**
 * Kiosk Exit Flow - Main Exports
 * Single import point for all kiosk exit functionality
 */

// Main Container
export { KioskExitContainer } from 'src/views/KioskExitContainer';

// Views
export {
  KioskExitIdleView,
} from 'src/views/KioskExitIdleView';
export {
  KioskExitIdentifyingView,
} from 'src/views/KioskExitIdentifyingView';
export {
  KioskExitPaymentSummaryView,
} from 'src/views/KioskExitPaymentSummaryView';
export {
  KioskExitQrisDisplayView,
} from 'src/views/KioskExitQrisDisplayView';
export {
  KioskExitCashierWaitingView,
} from 'src/views/KioskExitCashierWaitingView';
export {
  KioskExitResultView,
} from 'src/views/KioskExitResultView';
export {
  KioskExitSuccessView,
} from 'src/views/KioskExitSuccessView';

// Hooks
export { useExitFlow } from 'src/hooks/useExitFlow';
export { useQrScanner } from 'src/hooks/useQrScanner';

// API Functions
export {
  identifyTransactionByCode,
  submitExitRecording,
  getTransactionPayment,
  initiateQrisPayment,
  pollPaymentStatus,
  getCashierStatus,
  notifyCashier,
  createCashierEventSource,
} from 'src/lib/kioskExitApi';

// Types
export type {
  ExitFlowState,
  ExitFlowContext,
  ExitFlowError,
  LookupTransactionResponse,
  RecordExitResponse,
  QrisInitiationResponse,
  PaymentPollResponse,
  QrScannerResult,
} from 'src/types/kiosk-exit';

// Utilities
export { extractCodeFromQr, isValidTransactionCode } from 'src/lib/qrUtils';
export {
  requestCameraStream,
  stopCameraStream,
  captureFrameAsBlob,
  captureFrameAsBlobAsync,
  checkCameraPermission,
} from 'src/lib/cameraUtils';

// Constants
export {
  POLLING_CONFIG,
  CAMERA_CONFIG,
  OPERATION_TIMEOUTS,
  ERROR_CODES,
} from 'src/lib/kioskExitConstants';
