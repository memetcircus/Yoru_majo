/**
 * Property-based tests for error handling
 * Tests Properties 37 and 39 from the design document
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import fc from 'fast-check';
import axios, { AxiosError } from 'axios';
import {
  parseApiError,
  ApiError,
  isNetworkError,
  isServerError,
  isClientError,
  getErrorMessage,
} from './error-handler';
import { retryIfRetryable } from './retry';
import type { ApiErrorResponse } from '../types/api.types';

// Configure fast-check to run 100 iterations per property
const testConfig = { numRuns: 100 };

describe('Error Handling - Property-Based Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // **Feature: yorumajo-frontend, Property 39: Backend errors are parsed and displayed**
  describe('Property 39: Backend errors are parsed and displayed', () => {
    it('should parse 4xx client errors into user-friendly messages', () => {
      fc.assert(
        fc.property(
          // Generate random 4xx status codes
          fc.integer({ min: 400, max: 499 }),
          // Generate random error details
          fc.string({ minLength: 1, maxLength: 100 }),
          (statusCode, detail) => {
            // Create a mock Axios error with 4xx status
            const mockError = {
              isAxiosError: true,
              response: {
                status: statusCode,
                data: { detail } as ApiErrorResponse,
              },
              config: {},
              toJSON: () => ({}),
            } as AxiosError<ApiErrorResponse>;

            // Parse the error
            const apiError = parseApiError(mockError);

            // Property: All 4xx errors should be parsed into ApiError instances
            expect(apiError).toBeInstanceOf(ApiError);
            expect(apiError.statusCode).toBe(statusCode);
            expect(apiError.detail).toBe(detail);
            expect(apiError.message).toBeDefined();
            expect(typeof apiError.message).toBe('string');
            expect(apiError.message.length).toBeGreaterThan(0);
          }
        ),
        testConfig
      );
    });

    it('should parse 5xx server errors into user-friendly messages', () => {
      fc.assert(
        fc.property(
          // Generate random 5xx status codes
          fc.integer({ min: 500, max: 599 }),
          // Generate random error details
          fc.string({ minLength: 1, maxLength: 100 }),
          (statusCode, detail) => {
            // Create a mock Axios error with 5xx status
            const mockError = {
              isAxiosError: true,
              response: {
                status: statusCode,
                data: { detail } as ApiErrorResponse,
              },
              config: {},
              toJSON: () => ({}),
            } as AxiosError<ApiErrorResponse>;

            // Parse the error
            const apiError = parseApiError(mockError);

            // Property: All 5xx errors should be parsed into ApiError instances
            expect(apiError).toBeInstanceOf(ApiError);
            expect(apiError.statusCode).toBe(statusCode);
            expect(apiError.detail).toBe(detail);
            expect(apiError.message).toBeDefined();
            expect(typeof apiError.message).toBe('string');
            expect(apiError.message.length).toBeGreaterThan(0);
          }
        ),
        testConfig
      );
    });

    it('should parse network errors (no response) into user-friendly messages', () => {
      fc.assert(
        fc.property(
          // Generate random error messages
          fc.string({ minLength: 1, maxLength: 100 }),
          (errorMessage) => {
            // Create a mock Axios error with no response (network error)
            const mockError = {
              isAxiosError: true,
              request: {},
              message: errorMessage,
              config: {},
              toJSON: () => ({}),
            } as AxiosError;

            // Parse the error
            const apiError = parseApiError(mockError);

            // Property: Network errors should be parsed into ApiError instances
            expect(apiError).toBeInstanceOf(ApiError);
            expect(apiError.statusCode).toBeUndefined();
            expect(apiError.message).toBeDefined();
            expect(typeof apiError.message).toBe('string');
            expect(apiError.message.length).toBeGreaterThan(0);
            // Should mention network/connection issue
            expect(
              apiError.message.toLowerCase().includes('server') ||
                apiError.message.toLowerCase().includes('network') ||
                apiError.message.toLowerCase().includes('connection')
            ).toBe(true);
          }
        ),
        testConfig
      );
    });

    it('should map specific error details to appropriate messages', () => {
      fc.assert(
        fc.property(
          // Generate specific error scenarios
          fc.constantFrom(
            'session not found',
            'invalid session',
            'invalid round',
            'round already complete',
            'invalid card',
            'already selected',
            'phase complete'
          ),
          fc.integer({ min: 400, max: 499 }),
          (errorDetail, statusCode) => {
            // Create a mock Axios error with specific detail
            const mockError = {
              isAxiosError: true,
              response: {
                status: statusCode,
                data: { detail: errorDetail } as ApiErrorResponse,
              },
              config: {},
              toJSON: () => ({}),
            } as AxiosError<ApiErrorResponse>;

            // Parse the error
            const apiError = parseApiError(mockError);

            // Property: Specific error details should be mapped to user-friendly messages
            expect(apiError).toBeInstanceOf(ApiError);
            expect(apiError.message).toBeDefined();
            expect(apiError.message.length).toBeGreaterThan(0);
            // Message should be different from the raw detail
            expect(apiError.message).not.toBe(errorDetail);
          }
        ),
        testConfig
      );
    });

    it('should correctly identify error types', () => {
      fc.assert(
        fc.property(
          // Generate random status codes
          fc.integer({ min: 200, max: 599 }),
          (statusCode) => {
            // Create mock errors for different scenarios
            const serverError = {
              isAxiosError: true,
              response: {
                status: statusCode,
                data: { detail: 'test' } as ApiErrorResponse,
              },
              config: {},
              toJSON: () => ({}),
            } as AxiosError<ApiErrorResponse>;

            const networkError = {
              isAxiosError: true,
              request: {},
              message: 'Network error',
              config: {},
              toJSON: () => ({}),
            } as AxiosError;

            // Property: Error type identification should be consistent
            if (statusCode >= 500) {
              expect(isServerError(serverError)).toBe(true);
              expect(isClientError(serverError)).toBe(false);
            } else if (statusCode >= 400) {
              expect(isClientError(serverError)).toBe(true);
              expect(isServerError(serverError)).toBe(false);
            }

            expect(isNetworkError(networkError)).toBe(true);
            expect(isServerError(networkError)).toBe(false);
            expect(isClientError(networkError)).toBe(false);
          }
        ),
        testConfig
      );
    });

    it('should extract error messages consistently', () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 400, max: 599 }),
          fc.string({ minLength: 1, maxLength: 100 }),
          (statusCode, detail) => {
            // Create a mock Axios error
            const mockError = {
              isAxiosError: true,
              response: {
                status: statusCode,
                data: { detail } as ApiErrorResponse,
              },
              config: {},
              toJSON: () => ({}),
            } as AxiosError<ApiErrorResponse>;

            // Get error message
            const message = getErrorMessage(mockError);

            // Property: getErrorMessage should always return a non-empty string
            expect(typeof message).toBe('string');
            expect(message.length).toBeGreaterThan(0);

            // Should match parseApiError result
            const apiError = parseApiError(mockError);
            expect(message).toBe(apiError.message);
          }
        ),
        testConfig
      );
    });
  });

  // **Feature: yorumajo-frontend, Property 37: Persistent API failures show error**
  describe('Property 37: Persistent API failures show error', () => {
    it('should throw error after all retries are exhausted for retryable errors', async () => {
      fc.assert(
        await fc.asyncProperty(
          // Generate number of failures (should be > maxRetries)
          fc.integer({ min: 3, max: 10 }),
          // Generate error status codes (5xx for retryable errors)
          fc.integer({ min: 500, max: 599 }),
          async (failureCount, statusCode) => {
            let attemptCount = 0;

            // Create a function that fails multiple times
            const failingFunction = async () => {
              attemptCount++;
              const error = {
                isAxiosError: true,
                response: {
                  status: statusCode,
                  data: { detail: 'Server error' } as ApiErrorResponse,
                },
                config: {},
                toJSON: () => ({}),
              } as AxiosError<ApiErrorResponse>;
              throw error;
            };

            // Property: After maxRetries (2), the function should throw an error
            try {
              await retryIfRetryable(failingFunction, 2, 10); // Use short delay for testing
              // Should not reach here
              expect.fail('Should have thrown an error');
            } catch (error) {
              // Should have attempted 3 times (initial + 2 retries)
              expect(attemptCount).toBe(3);
              // Error should be thrown (raw Axios error, will be parsed by API service)
              expect(error).toBeDefined();
            }
          }
        ),
        { ...testConfig, timeout: 10000 } // Increase timeout for async tests
      );
    });

    it('should not retry non-retryable errors (4xx)', async () => {
      fc.assert(
        await fc.asyncProperty(
          // Generate 4xx status codes (non-retryable)
          fc.integer({ min: 400, max: 499 }),
          fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
          async (statusCode, detail) => {
            let attemptCount = 0;

            // Create a function that fails with a 4xx error
            const failingFunction = async () => {
              attemptCount++;
              const error = {
                isAxiosError: true,
                response: {
                  status: statusCode,
                  data: { detail } as ApiErrorResponse,
                },
                config: {},
                toJSON: () => ({}),
              } as AxiosError<ApiErrorResponse>;
              throw error;
            };

            // Property: 4xx errors should not be retried
            try {
              await retryIfRetryable(failingFunction, 2, 10);
              expect.fail('Should have thrown an error');
            } catch (error) {
              // Should have attempted only once (no retries)
              expect(attemptCount).toBe(1);
              // Error should be thrown (raw Axios error)
              expect(error).toBeDefined();
            }
          }
        ),
        { ...testConfig, timeout: 10000 }
      );
    });

    it('should show user-friendly error after retries exhausted', async () => {
      fc.assert(
        await fc.asyncProperty(
          fc.integer({ min: 500, max: 599 }),
          async (statusCode) => {
            let attemptCount = 0;

            // Create a function that always fails with a server error
            const failingFunction = async () => {
              attemptCount++;
              const error = {
                isAxiosError: true,
                response: {
                  status: statusCode,
                  data: { detail: 'Internal server error' } as ApiErrorResponse,
                },
                config: {},
                toJSON: () => ({}),
              } as AxiosError<ApiErrorResponse>;
              throw error;
            };

            // Property: After retries, error can be parsed into user-friendly message
            try {
              await retryIfRetryable(failingFunction, 2, 10);
              expect.fail('Should have thrown an error');
            } catch (error) {
              expect(attemptCount).toBe(3);
              
              // Parse the error (simulating what API service does)
              const apiError = parseApiError(error);
              expect(apiError).toBeInstanceOf(ApiError);
              
              // Should have a user-friendly message
              expect(apiError.message).toBeDefined();
              expect(typeof apiError.message).toBe('string');
              expect(apiError.message.length).toBeGreaterThan(0);
              // Should not be the raw error detail
              expect(apiError.message).not.toBe('Internal server error');
            }
          }
        ),
        { ...testConfig, timeout: 10000 }
      );
    });

    it('should handle network errors with retries', async () => {
      fc.assert(
        await fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 50 }),
          async (errorMessage) => {
            let attemptCount = 0;

            // Create a function that fails with a network error
            const failingFunction = async () => {
              attemptCount++;
              const error = {
                isAxiosError: true,
                request: {},
                message: errorMessage,
                config: {},
                toJSON: () => ({}),
              } as AxiosError;
              throw error;
            };

            // Property: Network errors should be retried
            try {
              await retryIfRetryable(failingFunction, 2, 10);
              expect.fail('Should have thrown an error');
            } catch (error) {
              // Should have attempted 3 times (initial + 2 retries)
              expect(attemptCount).toBe(3);
              
              // Parse the error (simulating what API service does)
              const apiError = parseApiError(error);
              expect(apiError).toBeInstanceOf(ApiError);
              
              // Should have network-related message
              expect(
                apiError.message.toLowerCase().includes('server') ||
                  apiError.message.toLowerCase().includes('network') ||
                  apiError.message.toLowerCase().includes('connection')
              ).toBe(true);
            }
          }
        ),
        { ...testConfig, timeout: 10000 }
      );
    });
  });
});
