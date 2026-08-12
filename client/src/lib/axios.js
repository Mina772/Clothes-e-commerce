import axios from 'axios';
import { store } from '@/app/store';
import { setCredentials, logout } from '@/features/auth/authSlice';

const baseURL = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach access token from the Redux store to every request.
api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Transparent refresh-token flow on 401.
let isRefreshing = false;
let queue = [];

const processQueue = (error, token = null) => {
  queue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  queue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response ? error.response.status : null;

    // Do not attempt refresh for auth endpoints or already-retried requests.
    const isAuthPath = original && /\/auth\/(login|register|refresh)/.test(original.url);

    if (status === 401 && original && !original._retry && !isAuthPath) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          queue.push({ resolve, reject });
        })
          .then((token) => {
            original.headers.Authorization = `Bearer ${token}`;
            return api(original);
          })
          .catch((err) => Promise.reject(err));
      }

      original._retry = true;
      isRefreshing = true;
      try {
        const { data } = await api.post('/auth/refresh');
        const newToken = data.data.accessToken;
        store.dispatch(setCredentials({ accessToken: newToken }));
        processQueue(null, newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        store.dispatch(logout());
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

/** Normalize an axios error into a readable message. */
export function getErrorMessage(error) {
  if (error && error.response && error.response.data) {
    const d = error.response.data;
    if (d.details && d.details.length) return d.details.map((x) => x.message).join(', ');
    if (d.message) return d.message;
  }
  return error && error.message ? error.message : 'Something went wrong';
}

export default api;
