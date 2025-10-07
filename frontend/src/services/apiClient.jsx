// src/services/apiClient.js
import axios from "axios";
import { useAuth } from "../context/AuthContext";
const API_URL = import.meta.env.VITE_API_URL;

// Log API URL on module load
console.log('apiClient - API_URL value:', API_URL);
console.log('apiClient - Full API_URL:', API_URL);


const apiClient = axios.create({
  baseURL: API_URL,
});

export const setupInterceptors = (auth) => {
  apiClient.interceptors.request.use((config) => {
    if (auth.accessToken) {
      config.headers.Authorization = `Bearer ${auth.accessToken}`;
    }
    return config;
  });

  apiClient.interceptors.response.use(
    (res) => res,
    async (err) => {
      const originalRequest = err.config;

      if (err.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          const newAccessToken = await auth.refresh();
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(err);
    }
  );
};

export default apiClient;
