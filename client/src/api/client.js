import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extract a user-friendly error message from an Axios error response.
 */
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || err?.message || fallback;
}

/**
 * Build Authorization header for student or admin calls without mixing tokens.
 */
export function authHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export default api;
