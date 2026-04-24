import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

if (!API_BASE_URL) {
  console.error(
    '[apiClient] VITE_API_BASE_URL is not defined. Check your .env file.'
  );
}

/**
 * Pre-configured axios instance.
 *
 * - `baseURL` is read from the VITE_API_BASE_URL env variable + /api/v1 prefix.
 * - `withCredentials: true` ensures httpOnly cookies are sent/received
 *   on every request (required for cookie-based auth).
 */
const apiClient = axios.create({
  baseURL: `${API_BASE_URL ?? ''}/api/v1`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/* ------------------------------------------------------------------ */
/*  Request interceptor — add Authorization header                     */
/* ------------------------------------------------------------------ */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('gate_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/* ------------------------------------------------------------------ */
/*  Response interceptor — centralised error handling                  */
/* ------------------------------------------------------------------ */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Network / CORS failure (no response from server)
    if (!axios.isAxiosError(error) || !error.response) {
      console.error('[apiClient] Network error:', error);
      return Promise.reject(
        new Error('Network error — please check your connection.')
      );
    }

    const { status, data } = error.response as {
      status: number;
      data: { message?: string } | undefined;
    };

    const message =
      data?.message ?? `Request failed with status ${status}`;

    // 401 → session expired / not authenticated
    if (status === 401) {
      console.warn('[apiClient] Unauthorized (401) — session may have expired.');
      // Optionally redirect to login here in the future
    }

    return Promise.reject(new Error(message));
  }
);

export default apiClient;
