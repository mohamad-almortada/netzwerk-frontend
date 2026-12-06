import axios from 'axios';
import { API_URL, getToken, refreshSession, clearSession } from './authService';

const apiClient = axios.create({ baseURL: API_URL });

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Abgelaufenes Access-Token: einmal per Refresh-Token erneuern und die Anfrage wiederholen.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status !== 401 || !original || original._retried) {
      return Promise.reject(error);
    }
    original._retried = true;
    try {
      const session = await refreshSession();
      original.headers.Authorization = `Bearer ${session.token}`;
      return apiClient(original);
    } catch {
      clearSession();
      window.location.reload();
      return Promise.reject(error);
    }
  },
);

export default apiClient;
