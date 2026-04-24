export interface GateSession {
  gate_id: string;
  gate_name: string;
  gate_type: 'entry' | 'exit';
  zone_id: string;
}

export function decodeGateToken(token: string): GateSession {
  const base64Url = token.split('.')[1];
  if (!base64Url) {
    throw new Error('Token gate tidak valid');
  }

  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split('')
      .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join('')
  );

  return JSON.parse(jsonPayload) as GateSession;
}

export function getGateSession(): GateSession | null {
  const token = localStorage.getItem('gate_token');
  if (!token) {
    return null;
  }

  try {
    return decodeGateToken(token);
  } catch (error) {
    console.error('Failed to decode gate token:', error);
    return null;
  }
}

export function clearGateSession(): void {
  localStorage.removeItem('gate_token');
  localStorage.removeItem('zone_id');
  localStorage.removeItem('gate_ids');
}

export function getApiBaseUrl(): string {
  return (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
}
