import apiClient from './apiClient';
import type { GateCashierAssignment, GateCashierMode } from 'src/types/gateCashier';
import type { Role, User } from 'src/types/user';

interface ApiEnvelope {
  data?: unknown;
}

interface RecordLike {
  [key: string]: unknown;
}

function isRecordLike(value: unknown): value is RecordLike {
  return typeof value === 'object' && value !== null;
}

function extractData(value: unknown): unknown {
  if (isRecordLike(value) && 'data' in value) {
    return value.data;
  }

  return value;
}

function normalizeRole(value: unknown): Role {
  if (!isRecordLike(value)) {
    return {
      id: '',
      name: '',
      description: '',
    };
  }

  return {
    id: typeof value.id === 'string' ? value.id : '',
    name: typeof value.name === 'string' ? value.name : '',
    description: typeof value.description === 'string' ? value.description : '',
  };
}

function normalizeUser(value: unknown): User | null {
  if (!isRecordLike(value)) {
    return null;
  }

  const id = typeof value.id === 'string' ? value.id : '';
  const name = typeof value.name === 'string' ? value.name : '';

  if (!id || !name) {
    return null;
  }

  return {
    id,
    name,
    username: typeof value.username === 'string' ? value.username : '',
    email: typeof value.email === 'string' ? value.email : '',
    is_active: typeof value.is_active === 'boolean' ? value.is_active : true,
    role: normalizeRole(value.role),
    created_at: typeof value.created_at === 'string' ? value.created_at : '',
    updated_at: typeof value.updated_at === 'string' ? value.updated_at : '',
  };
}

function normalizeAssignment(value: unknown): GateCashierAssignment {
  const data = extractData(value);

  if (!isRecordLike(data)) {
    return { user: null };
  }

  const user =
    normalizeUser(data.user) ??
    normalizeUser(data.cashier) ??
    normalizeUser(data.assigned_user) ??
    normalizeUser(data.cashier_user) ??
    normalizeUser(data);

  return {
    user,
    assigned_at:
      typeof data.assigned_at === 'string'
        ? data.assigned_at
        : typeof data.updated_at === 'string'
          ? data.updated_at
          : undefined,
  };
}

function normalizeMode(value: unknown): GateCashierMode | null {
  const data = extractData(value);

  if (typeof data === 'string' && (data === 'manless' || data === 'with_cashier')) {
    return data;
  }

  if (!isRecordLike(data) || typeof data.mode !== 'string') {
    return null;
  }

  if (data.mode === 'manless' || data.mode === 'with_cashier') {
    return data.mode;
  }

  return null;
}

export async function getGateCashierAssignment(
  zoneId: string,
  gateId: string
): Promise<GateCashierAssignment> {
  try {
    const response = await apiClient.get<ApiEnvelope>(`/zones/${zoneId}/gates/${gateId}/cashier`);
    return normalizeAssignment(response.data);
  } catch (error) {
    if (error instanceof Error && error.message.includes('status 404')) {
      return { user: null };
    }

    throw error;
  }
}

export async function updateGateMode(
  zoneId: string,
  gateId: string,
  mode: GateCashierMode
): Promise<GateCashierMode | null> {
  const response = await apiClient.patch<ApiEnvelope>(`/zones/${zoneId}/gates/${gateId}/mode`, {
    mode,
  });

  return normalizeMode(response.data);
}

export async function assignGateCashier(
  zoneId: string,
  gateId: string,
  userId: string
): Promise<GateCashierAssignment> {
  const response = await apiClient.put<ApiEnvelope>(`/zones/${zoneId}/gates/${gateId}/cashier`, {
    user_id: userId,
  });

  return normalizeAssignment(response.data);
}

export async function unassignGateCashier(zoneId: string, gateId: string): Promise<void> {
  await apiClient.delete(`/zones/${zoneId}/gates/${gateId}/cashier`);
}
