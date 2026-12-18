import axios from 'axios';

export const API_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const TOKEN_KEY = 'token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY);

export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((cfg) => {
  const t = getToken();
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (
      axios.isAxiosError(err) &&
      err.response?.status === 401 &&
      err.config?.url !== '/auth/login'
    ) {
      setToken(null);
      window.location.href = '/login';
    }
    return Promise.reject(err);
  },
);

export function errorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    const m = e.response?.data?.message;
    if (Array.isArray(m)) return m.join(', ');
    return m ?? e.message;
  }
  return 'Something went wrong';
}
