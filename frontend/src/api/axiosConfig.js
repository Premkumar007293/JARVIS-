import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
});

// ── REQUEST: Attach JWT token ──
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jarvis_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── RESPONSE: Handle 401 globally ──
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear local storage
      localStorage.removeItem('jarvis_token');
      // Trigger a page reload to reset auth state
      // The AuthContext will re-detect missing token and redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
