import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * ============================================================================
 * HTTP CLIENT ADAPTER (Theme 1: Low Coupling, Theme 3: Interoperability)
 * ============================================================================
 * Centralized Axios instance configured with withCredentials: true.
 * This ensures the JWT httpOnly cookie is automatically transmitted on all
 * requests across origins, establishing secure Virtual Identity without
 * exposing credentials to malicious client-side scripts.
 * ============================================================================
 */
export const http = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Network request failed';
    return Promise.reject(new Error(message));
  }
);
