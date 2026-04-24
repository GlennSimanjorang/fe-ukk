export interface OCRResult {
  photo_type: string;
  ocr_detected_plate: string;
  actual_plate: string;
  is_match: boolean;
}

export interface Transaction {
  id: string;
  transaction_code: string;
  entry_gate_id: string;
  entry_method: string;
  rfid_card_id: string | null;
  entry_qr_code: string | null;
  entry_qr_code_image: string | null;
  entry_at: string;
  entry_photo_url: string | null;
  entry_photo_path: string | null;
  exit_photo_url: string | null;
  exit_photo_path: string | null;
  exit_gate_id: string | null;
  exit_method: string | null;
  exit_at: string | null;
  vehicle_id: string | null;
  fee_config_id: string | null;
  calculated_fee: number | null;
  holiday_rate_id: string | null;
  status: 'open' | 'exited' | 'paid' | 'cancelled' | 'awaiting_payment' | 'overridden';
  receipt_printed: boolean;
  zone_id: string;
  created_at: string;
  updated_at: string;
  plate_number?: string;
  ocr?: OCRResult[];
}

export interface TransactionListResponse {
  success: boolean;
  meta: {
    code: string;
    message: string;
  };
  data: Transaction[];
  pagination: {
    meta: {
      current_page: number;
      from: number;
      last_page: number;
      per_page: number;
      to: number;
      total: number;
      max_amount?: number;
    };
  };
}
