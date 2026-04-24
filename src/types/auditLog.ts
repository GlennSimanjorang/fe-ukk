export interface AuditLog {
  id: string;
  event_type: string;
  actor_id: string;
  actor_role: string;
  target_type: string;
  target_id: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

export interface AuditLogListResponse {
  success: boolean;
  meta: {
    code: string;
    message: string;
  };
  data: AuditLog[];
  pagination: {
    meta: {
      current_page: number;
      from: number;
      last_page: number;
      per_page: number;
      to: number;
      total: number;
    };
  };
}
