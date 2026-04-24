export interface Zone {
  id: string;
  name: string;
  description: string;
  capacity: number;
  additional_fee: number;
  for_vehicle_type_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ZoneCreatePayload {
  name: string;
  description: string;
  capacity: number;
  additional_fee: number;
}

export interface ZoneUpdatePayload {
  name: string;
  description: string;
  capacity: number;
  additional_fee: number;
}

export interface PaginationLinks {
  self: string;
  first: string;
  last: string;
  next: string | null;
  prev: string | null;
}

export interface PaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
  path: string;
}

export interface ZoneListResponse {
  success: boolean;
  meta: {
    code: string;
    message: string;
  };
  data: Zone[];
  pagination: {
    links: PaginationLinks;
    meta: PaginationMeta;
  };
}

export interface ZoneListParams {
  page?: number;
  search?: string;
  active?: boolean;
  sort_by?: string;
  sort_order?: string;
}
