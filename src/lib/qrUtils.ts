/**
 * QR Code Utilities
 * Regex matching and QR code extraction helpers
 */

import type { QrScannerResult } from 'src/types/kiosk-exit';

/**
 * Extract transaction code from QR string using regex
 * Expected format: Could be various formats, adjust regex as needed
 * Example: "TXN:abc123def456" or just "abc123def456"
 */
export function extractCodeFromQr(qrString: string): QrScannerResult {
  const now = Date.now();

  // Trim whitespace
  const trimmed = qrString.trim();

  if (!trimmed) {
    return {
      raw: qrString,
      isValid: false,
      extractedAt: now,
    };
  }

  // Try different regex patterns
  // Pattern 1: TXN:CODE format
  let match = trimmed.match(/TXN:([A-Za-z0-9\-_]+)/i);
  if (match?.[1]) {
    return {
      raw: qrString,
      code: match[1],
      isValid: true,
      extractedAt: now,
    };
  }

  // Pattern 2: Pure alphanumeric (assume entire string is code)
  if (/^[A-Za-z0-9\-_]+$/.test(trimmed) && trimmed.length >= 8) {
    // Try to normalize branded prefixes like "PARKIEEE-PKR-20260420-00064" -> "PKR-20260420-00064"
    const transactionCodeMatch = trimmed.match(/([A-Za-z]{2,5}-\d{8}-\d{4,})/);
    return {
      raw: qrString,
      code: transactionCodeMatch?.[1] ?? trimmed,
      isValid: true,
      extractedAt: now,
    };
  }

  // Pattern 3: Code in brackets or quotes
  match = trimmed.match(/[\[\{"]?([A-Za-z0-9\-_]{8,})[\]\}"]?/);
  if (match?.[1]) {
    return {
      raw: qrString,
      code: match[1],
      isValid: true,
      extractedAt: now,
    };
  }

  // Fallback: return as-is but mark as potentially valid
  return {
    raw: qrString,
    code: trimmed,
    isValid: true,
    extractedAt: now,
  };
}

/**
 * Validate extracted code format
 */
export function isValidTransactionCode(code: string): boolean {
  if (!code || code.length < 8) {
    return false;
  }
  // Allow alphanumeric, hyphens, underscores
  return /^[A-Za-z0-9\-_]+$/.test(code);
}
