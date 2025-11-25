/**
 * API Service for Yoru Majo frontend
 * Handles all HTTP communication with the backend API
 */

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { retryIfRetryable } from '../utils/retry';
import { parseApiError } from '../utils/error-handler';
import type {
  StartSessionRequest,
  StartSessionResponse,
  GetSessionResponse,
  RoundStartResponse,
  CardSelectResponse,
  RoundCompleteResponse,
  TestCompleteResponse,
  FreeQuestionRequest,
  FreeQuestionResponse,
  OmenAskResponse,
  ApiErrorResponse,
} from '../types/api.types';

/**
 * API Service class
 * Manages HTTP client configuration and provides methods for all backend endpoints
 */
class ApiService {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    // Get backend URL from environment variables
    this.baseURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

    // Create Axios instance with base configuration
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 90000, // 90 second timeout (increased for analysis endpoint)
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Set up request interceptor
    this.client.interceptors.request.use(
      this.handleRequest.bind(this),
      this.handleRequestError.bind(this)
    );

    // Set up response interceptor
    this.client.interceptors.response.use(
      this.handleResponse.bind(this),
      this.handleResponseError.bind(this)
    );
  }

  /**
   * Request interceptor - logs outgoing requests
   */
  private handleRequest(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.data);
    return config;
  }

  /**
   * Request error interceptor
   */
  private handleRequestError(error: AxiosError): Promise<AxiosError> {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }

  /**
   * Response interceptor - logs successful responses
   */
  private handleResponse(response: AxiosResponse): AxiosResponse {
    console.log(`[API] Response from ${response.config.url}:`, response.data);
    return response;
  }

  /**
   * Response error interceptor - handles and logs errors
   */
  private handleResponseError(error: AxiosError<ApiErrorResponse>): Promise<never> {
    // Parse the error into a user-friendly format
    const apiError = parseApiError(error);

    if (error.response) {
      // Server responded with error status
      console.error(
        `[API] Error ${error.response.status} from ${error.config?.url}:`,
        error.response.data
      );
      console.error(`[API] User-friendly message: ${apiError.message}`);
    } else if (error.request) {
      // Request made but no response received
      console.error('[API] No response received:', error.message);
      console.error(`[API] User-friendly message: ${apiError.message}`);
    } else {
      // Error setting up request
      console.error('[API] Request setup error:', error.message);
      console.error(`[API] User-friendly message: ${apiError.message}`);
    }

    // Reject with the parsed API error
    return Promise.reject(apiError);
  }

  /**
   * Get the base URL being used
   */
  getBaseURL(): string {
    return this.baseURL;
  }

  // ============================================================================
  // Session Endpoints
  // ============================================================================

  /**
   * Start a new ritual session
   * @param mode - "normal" (3 rounds) or "deep" (6 rounds)
   * @returns Session data with initial round info
   */
  async startSession(mode: StartSessionRequest['mode']): Promise<StartSessionResponse> {
    return retryIfRetryable(async () => {
      const response = await this.client.post<StartSessionResponse>('/api/session/start', { mode });
      return response.data;
    });
  }

  /**
   * Get current session state
   * @param sessionId - Session UUID
   * @returns Complete session state
   */
  async getSession(sessionId: string): Promise<GetSessionResponse> {
    return retryIfRetryable(async () => {
      const response = await this.client.get<GetSessionResponse>(`/api/session/${sessionId}`);
      return response.data;
    });
  }

  // ============================================================================
  // Round Endpoints
  // ============================================================================

  /**
   * Start a new round
   * @param sessionId - Session UUID
   * @param roundIndex - Round number (0-based)
   * @returns Round data with deck and card IDs
   */
  async startRound(sessionId: string, roundIndex: number): Promise<RoundStartResponse> {
    return retryIfRetryable(async () => {
      const response = await this.client.post<RoundStartResponse>('/api/round/start', {
        sessionId,
        roundIndex,
      });
      return response.data;
    });
  }

  /**
   * Select a fear card (user fears/rejects this face)
   * @param sessionId - Session UUID
   * @param roundIndex - Round number (0-based)
   * @param cardId - Card ID (e.g., "A1")
   * @returns Updated round state
   */
  async selectFearCard(
    sessionId: string,
    roundIndex: number,
    cardId: string
  ): Promise<CardSelectResponse> {
    return retryIfRetryable(async () => {
      const response = await this.client.post<CardSelectResponse>('/api/card/select/fear', {
        sessionId,
        roundIndex,
        cardId,
      });
      return response.data;
    });
  }

  /**
   * Select a closer card (user would let this face closer)
   * @param sessionId - Session UUID
   * @param roundIndex - Round number (0-based)
   * @param cardId - Card ID (e.g., "A3")
   * @returns Updated round state
   */
  async selectCloserCard(
    sessionId: string,
    roundIndex: number,
    cardId: string
  ): Promise<CardSelectResponse> {
    return retryIfRetryable(async () => {
      const response = await this.client.post<CardSelectResponse>('/api/card/select/closer', {
        sessionId,
        roundIndex,
        cardId,
      });
      return response.data;
    });
  }

  /**
   * Complete a round and compute vector scores
   * @param sessionId - Session UUID
   * @param roundIndex - Round number (0-based)
   * @returns Vector scores and final round flag
   */
  async completeRound(sessionId: string, roundIndex: number): Promise<RoundCompleteResponse> {
    return retryIfRetryable(async () => {
      const response = await this.client.post<RoundCompleteResponse>('/api/round/complete', {
        sessionId,
        roundIndex,
      });
      return response.data;
    });
  }

  // ============================================================================
  // Analysis & Omen Endpoints
  // ============================================================================

  /**
   * Complete all rounds and trigger psychological analysis
   * @param sessionId - Session UUID
   * @returns Analysis result with persona snapshot and scorecard data
   * 
   * Note: NO RETRY for this endpoint - analysis is expensive and should only run once
   */
  async completeTest(sessionId: string): Promise<TestCompleteResponse> {
    // Direct call without retry wrapper - analysis takes 60-90s and should not be retried
    const response = await this.client.post<TestCompleteResponse>(
      `/api/test/complete?session_id=${sessionId}`
    );
    return response.data;
  }

  /**
   * Submit a free-form question to the mirror
   * @param sessionId - Session UUID
   * @param question - User's question
   * @param classification - Pre-classified question type
   * @returns Omen or safety response based on classification
   */
  async submitFreeQuestion(
    sessionId: string,
    question: string,
    classification: FreeQuestionRequest['classification']
  ): Promise<FreeQuestionResponse> {
    return retryIfRetryable(async () => {
      const response = await this.client.post<FreeQuestionResponse>('/api/question/free', {
        sessionId,
        question,
        classification,
      });
      return response.data;
    });
  }

  /**
   * Ask the mirror a question (unified endpoint with classification + omen generation)
   * @param sessionId - Session UUID
   * @param question - User's question
   * @param attemptNumber - 1 or 2 (for retry logic)
   * @returns Classification, response text, and retry flag
   * 
   * Note: NO RETRY for this endpoint - classification and omen generation should only run once per attempt
   */
  async askOmen(
    sessionId: string,
    question: string,
    attemptNumber: number = 1
  ): Promise<OmenAskResponse> {
    // Direct call without retry wrapper - expensive LLM calls
    const response = await this.client.post<OmenAskResponse>('/api/omen/ask', {
      sessionId,
      question,
      attemptNumber,
    });
    return response.data;
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Export class for testing
export { ApiService };
