import axios, { AxiosError } from 'axios';
import type { ApiErrorPayload } from '../types/api';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiErrorMessage(error: unknown, fallback = 'An unexpected error occurred.'): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorPayload>;
    if (axiosError.response?.data) {
      const { message, error: errText } = axiosError.response.data;
      if (message) return message;
      if (errText) return errText;
    }
    if (axiosError.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection and try again.';
    }
    if (!axiosError.response) {
      return 'Unable to reach the DevDeploy API server. Please ensure the backend is running.';
    }
    return axiosError.message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
