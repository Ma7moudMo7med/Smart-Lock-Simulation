import axios from 'axios';

/**
 * Dynamic IP / dynamic-host friendly API client.
 *
 * We DO NOT hardcode any IP, hostname or port here. The frontend issues
 * requests with a RELATIVE base URL, so the browser always uses the same
 * origin it was loaded from (window.location.origin). The Next.js server
 * then reverse-proxies `/api/*` and `/health` to the backend container
 * via `INTERNAL_API_URL` (defined in next.config.ts).
 *
 * Result: the dashboard works on every IP / DHCP lease / network the
 * laptop or server happens to be on. No rebuild required when the IP
 * changes.
 *
 * Optional override: if NEXT_PUBLIC_API_URL is set at build time it will
 * be respected (mostly useful for local `npm run dev` against a remote
 * backend). When unset, we use relative URLs.
 */
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').trim();

const api = axios.create({
  baseURL: API_URL, // '' -> same-origin relative requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add JWT token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Interceptor to handle errors (simulated verbose errors for honeypot)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Do not auto-redirect to login here to allow "vulnerable" behavior exploration
      }
    }
    return Promise.reject(error);
  }
);

export default api;
