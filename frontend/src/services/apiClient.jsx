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

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

export const setupInterceptors = (auth) => {
  console.log('Setting up interceptors with auth:', auth);
  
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

      // Handle email verification errors globally
      const status = err.response?.status;
      const data = err.response?.data;
      console.log('data:', data.error);
      const isEmailNotVerified =
        (status === 400 && (
          data?.error === 'Email Not Verified'
        )) || status === 403;
      if (isEmailNotVerified) {
        window.location.href = '/email-verification';
        return Promise.reject(err);
      }

      if (err.response?.status === 401 && !originalRequest._retry) {
        // Special handling for cart/exists endpoint - redirect to login
        if (originalRequest.url && originalRequest.url.includes('/cart/exists')) {
          console.log('401 error for cart/exists endpoint, redirecting to login...');
          window.location.href = '/login';
          return Promise.reject(err);
        }
        
        console.log('401 error detected, attempting token refresh...');
        
        if (isRefreshing) {
          console.log('Already refreshing, queuing request...');
          // If already refreshing, queue this request
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          }).catch(err => {
            return Promise.reject(err);
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          console.log('Calling auth.refresh()...');
          const newAccessToken = await auth.refresh();
          console.log('Token refresh successful, retrying original request...');
          processQueue(null, newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          console.error('Token refresh failed:', refreshError);
          processQueue(refreshError, null);
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(err);
    }
  );
};

export default apiClient;
