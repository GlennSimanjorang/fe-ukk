export interface PairingRequest {
  code: string;
  qr_content: string;
  qr_base64: string;
  expires_at: string;
}

export interface PairingStatus {
  code: string;
  status: 'pending' | 'confirmed' | 'expired';
  is_expired: boolean;
  expires_at: string;
  created_at: string;
  ip_address: string;
}

export interface PairingConfirmPayload {
  gate_id: string;
}

export interface PairingConfirmResponse {
  gate_jwt: string;
  expires_at: string;
  gate: {
    id: string;
    name: string;
    gate_type: 'entry' | 'exit';
    mode?: string;
    zone_id: string;
    zone_name: string;
  };
}
