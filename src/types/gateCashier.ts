import type { User } from 'src/types/user';

export type GateCashierMode = 'manless' | 'with_cashier';

export interface GateCashierAssignment {
  user: User | null;
  assigned_at?: string;
}
