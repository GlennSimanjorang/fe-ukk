export type PermissionNode =
  | 'gate.override'
  | 'gate.manage'
  | 'gate.pair'
  | 'gate.view'
  | 'zone.manage'
  | 'zone.view'
  | 'fee.edit'
  | 'fee.view'
  | 'user.manage'
  | 'user.view'
  | 'cashier.assign'
  | 'cashier.ability'
  | 'payment.cash'
  | 'payment.qris'
  | 'payment.refund'
  | 'transaction.view'
  | 'transaction.cancel'
  | 'override.perform'
  | 'override.config'
  | 'rfid.manage'
  | 'rfid.view'
  | 'report.view'
  | 'config.edit'
  | 'audit.read';

export interface Permission {
  id: string;
  node: PermissionNode;
  description: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
}

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  is_active: boolean;
  role: Role;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  success: boolean;
  meta: {
    code: string;
    message: string;
  };
  data: {
    token: string;
    user: User;
  };
}

/** Payload sent to POST /auth/login */
export interface LoginPayload {
  identifier: string;
  password: string;
}
