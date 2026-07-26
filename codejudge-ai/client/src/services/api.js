import axios from 'axios';

/**
 * Single Axios instance used by every service module in the app.
 * In dev, requests to /api are proxied to the backend by Vite
 * (see vite.config.js), so baseURL just needs to be '/api'.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT from localStorage to every request, if present.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cj_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Centralized 401 handling — clears stale sessions.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('cj_token');
    }
    return Promise.reject(error);
  }
);

export default api;
