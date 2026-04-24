/**
 * Kiosk Exit Flow - Constants
 */

/** Polling configuration */
export const POLLING_CONFIG = {
  INTERVAL_MS: 3000, // Poll every 3 seconds
  MAX_ATTEMPTS: 300, // Max 15 minutes (3s × 300 = 900s)
  TIMEOUT_MS: 900000, // 15 minute hard timeout
} as const;

/** Camera configuration */
export const CAMERA_CONFIG = {
  FACING_MODE: 'environment' as const,
  FRAME_WIDTH: 1280,
  FRAME_HEIGHT: 720,
  CAPTURE_QUALITY: 0.8, // JPEG quality (0-1)
} as const;

/** Timeout for various operations */
export const OPERATION_TIMEOUTS = {
  IDENTIFICATION_MS: 10000, // 10 seconds to identify
  EXIT_RECORDING_MS: 15000, // 15 seconds to submit photo
  QRIS_INITIATION_MS: 10000, // 10 seconds to get QRIS
  CASHIER_RESPONSE_MS: 20000, // 20 seconds to wait cashier response
  SUCCESS_DISPLAY_MS: 8000, // 8 second success message
} as const;

/** Error codes */
export const ERROR_CODES = {
  CAMERA_PERMISSION_DENIED: 'CAMERA_PERMISSION_DENIED',
  CAMERA_NOT_FOUND: 'CAMERA_NOT_FOUND',
  INVALID_QR_FORMAT: 'INVALID_QR_FORMAT',
  IDENTIFICATION_FAILED: 'IDENTIFICATION_FAILED',
  EXIT_RECORDING_FAILED: 'EXIT_RECORDING_FAILED',
  QRIS_INITIATION_FAILED: 'QRIS_INITIATION_FAILED',
  CASHIER_STATUS_FAILED: 'CASHIER_STATUS_FAILED',
  CASHIER_NOTIFY_FAILED: 'CASHIER_NOTIFY_FAILED',
  PAYMENT_TIMEOUT: 'PAYMENT_TIMEOUT',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  PAYMENT_EXPIRED: 'PAYMENT_EXPIRED',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;
