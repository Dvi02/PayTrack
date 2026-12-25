import axios from 'axios';
import { clearSession, isTokenExpired, redirectToLogin } from '../utils/authSession';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const isAuthAttempt = (url = '') =>
  url.includes('/auth/login') || url.includes('/auth/register');

const endExpiredSession = () => {
  clearSession();
  redirectToLogin();
};

// Automatically attach JWT token to API requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token && isTokenExpired(token) && !isAuthAttempt(config.url)) {
      endExpiredSession();
      return Promise.reject(new axios.CanceledError('Session expired'));
    }

    if (token && !isTokenExpired(token)) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    if (status === 401 && !isAuthAttempt(url)) {
      endExpiredSession();
    }

    return Promise.reject(error);
  }
);

export default api;