/**
 * Error handling utilities for API errors
 * Maps backend error responses to user-friendly messages
 */

import { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types/api.types';

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  public statusCode?: number;
  public detail?: string;

  constructor(message: string, statusCode?: number, detail?: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.detail = detail;
  }
}

/**
 * Parse backend error response and return user-friendly message
 * @param error - Axios error object
 * @returns User-friendly error message
 */
export function parseApiError(error: unknown): ApiError {
  // Handle Axios errors
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;

    if (axiosError.response) {
      // Server responded with error status
      const statusCode = axiosError.response.status;
      const detail = axiosError.response.data?.detail || 'Unknown error';

      return new ApiError(
        mapErrorCodeToMessage(statusCode, detail),
        statusCode,
        detail
      );
    } else if (axiosError.request) {
      // Request made but no response received
      return new ApiError(
        'Unable to reach the server. Please check your internet connection.',
        undefined,
        'Network error'
      );
    } else {
      // Error setting up request
      return new ApiError(
        'An unexpected error occurred. Please try again.',
        undefined,
        axiosError.message
      );
    }
  }

  // Handle generic errors
  if (error instanceof Error) {
    return new ApiError(error.message);
  }

  // Unknown error type
  return new ApiError('An unexpected error occurred. Please try again.');
}

/**
 * Map HTTP status codes and error details to user-friendly messages
 * @param statusCode - HTTP status code
 * @param detail - Error detail from backend
 * @returns User-friendly error message
 */
function mapErrorCodeToMessage(statusCode: number, detail: string): string {
  // Check for specific error messages from backend
  const lowerDetail = detail.toLowerCase();

  // Session-related errors
  if (lowerDetail.includes('session not found')) {
    return 'Your session has expired. Please start a new ritual.';
  }

  if (lowerDetail.includes('invalid session')) {
    return 'Invalid session. Please start a new ritual.';
  }

  // Round-related errors
  if (lowerDetail.includes('invalid round')) {
    return 'Invalid round. Please refresh and try again.';
  }

  if (lowerDetail.includes('round already complete')) {
    return 'This round is already complete.';
  }

  // Card selection errors
  if (lowerDetail.includes('invalid card')) {
    return 'Invalid card selection. Please try again.';
  }

  if (lowerDetail.includes('already selected')) {
    return 'This card has already been selected.';
  }

  if (lowerDetail.includes('phase complete')) {
    return 'This phase is already complete.';
  }

  // Generic status code mapping
  switch (statusCode) {
    case 400:
      return `Invalid request: ${detail}`;
    case 401:
      return 'Authentication required. Please refresh the page.';
    case 403:
      return 'Access denied. Please start a new ritual.';
    case 404:
      return 'Resource not found. Please start a new ritual.';
    case 408:
      return 'Request timeout. Please try again.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
      return 'The mirror is clouded. Please try again in a moment.';
    case 502:
      return 'The mirror is temporarily unavailable. Please try again.';
    case 503:
      return 'The ritual is temporarily unavailable. Please try again later.';
    case 504:
      return 'The mirror took too long to respond. Please try again.';
    default:
      if (statusCode >= 500) {
        return 'A server error occurred. Please try again later.';
      }
      return `An error occurred: ${detail}`;
  }
}

/**
 * Check if an error is a network error (no response from server)
 * @param error - Error to check
 * @returns True if network error
 */
export function isNetworkError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError;
    return !axiosError.response && !!axiosError.request;
  }
  return false;
}

/**
 * Check if an error is a server error (5xx status code)
 * @param error - Error to check
 * @returns True if server error
 */
export function isServerError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError;
    return !!axiosError.response && axiosError.response.status >= 500;
  }
  return false;
}

/**
 * Check if an error is a client error (4xx status code)
 * @param error - Error to check
 * @returns True if client error
 */
export function isClientError(error: unknown): boolean {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError;
    return (
      !!axiosError.response &&
      axiosError.response.status >= 400 &&
      axiosError.response.status < 500
    );
  }
  return false;
}

/**
 * Get error message from any error type
 * @param error - Error object
 * @returns Error message string
 */
export function getErrorMessage(error: unknown): string {
  const apiError = parseApiError(error);
  return apiError.message;
}
