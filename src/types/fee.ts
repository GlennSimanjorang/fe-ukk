// ===== FEE CONFIG TYPES =====

export interface FeeTier {
  id: string;
  tier_order: number;
  duration_minutes: number;
  fee_amount: number;
  is_last_tier: boolean;
}

export interface FeeTierPayload {
  tier_order: number;
  duration_minutes: number;
  fee_amount: number;
  is_last_tier: boolean;
}

export interface FeeConfig {
  id: string;
  zone_id: string;
  vehicle_type_id: string;
  base_fee: number;
  grace_period_minutes: number;
  is_active: boolean;
  effective_from: string;
  effective_until: string | null;
  created_by: string;
  created_at: string;
  updated_at?: string;
  tiers: FeeTier[];
}

export interface FeeConfigCreatePayload {
  zone_id: string;
  vehicle_type_id: string;
  base_fee: number;
  grace_period_minutes: number;
  effective_from: string;
  effective_until: string | null;
  tiers: FeeTierPayload[];
}

export interface FeeConfigListResponse {
  success: boolean;
  meta: { code: string; message: string };
  data: FeeConfig[];
  pagination: {
    meta: {
      total: number;
      per_page: number;
      current_page: number;
      last_page: number;
    };
  };
}

// ===== HOLIDAY RATE TYPES =====

export type HolidayRateCreatePayload =
  | {
      name: string;
      date_start: string;
      date_end: string;
      rate_type: "multiplier";
      multiplier: number;
      applies_to_zone_id: string | null;
      applies_to_vehicle_type_id: string | null;
    }
  | {
      name: string;
      date_start: string;
      date_end: string;
      rate_type: "override";
      override_fee: number;
      applies_to_zone_id: string | null;
      applies_to_vehicle_type_id: string | null;
    };

export interface HolidayRate {
  id: string;
  name: string;
  date_start: string;
  date_end: string;
  rate_type: "multiplier" | "override";
  multiplier?: number;
  override_fee?: number;
  applies_to_zone_id: string | null;
  applies_to_vehicle_type_id: string | null;
  created_by: string;
  created_at: string;
  updated_at?: string;
}

export interface HolidayRateListResponse {
  success: boolean;
  meta: { code: string; message: string };
  data: HolidayRate[];
  pagination: {
    meta: {
      total: number;
      per_page: number;
      current_page: number;
      last_page: number;
    };
  };
}

// ===== VEHICLE TYPE TYPES =====

export interface VehicleType {
  id: string;
  name: string;
  minimum_fee: number;
  description?: string;
  created_at: string;
  updated_at?: string;
}
