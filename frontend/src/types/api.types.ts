/**
 * API request and response type definitions for Yoru Majo frontend.
 * These types match the backend API contract.
 */

import type { GameMode, RoundPhase, AnalysisResult } from "./session.types";

/**
 * Classification types for free-form questions
 */
export type Classification =
  | "relevant"
  | "irrelevant_statement"
  | "inappropriate_query"
  | "harmful_query";

/**
 * Response route types based on classification
 */
export type ResponseRoute =
  | "omen"
  | "irrelevant_rejection"
  | "inappropriate_rejection"
  | "crisis_support";

// ============================================================================
// Session Endpoints
// ============================================================================

/**
 * Request to start a new ritual session
 */
export interface StartSessionRequest {
  mode: GameMode;
}

/**
 * Response after starting a session
 */
export interface StartSessionResponse {
  sessionId: string;
  mode: GameMode;
  currentRoundIndex: number;
  deckId: string;
  cardIds: string[];
}

/**
 * Response when getting session state
 */
export interface GetSessionResponse {
  sessionId: string;
  mode: GameMode;
  currentRoundIndex: number;
  rounds: Array<{
    roundIndex: number;
    deckId: string;
    cardIds: string[];
    fearSelections: string[];
    closerSelections: string[];
    phase: RoundPhase;
  }>;
  vectorScores: Record<string, number>;
  shadowProfile?: {
    dominantFactors: string[];
    rejectedFactors: string[];
    contradictions: string[];
    compensations: string[];
    surfaceVsShadowTension?: string;
  };
  personaSnapshotTitle?: string;
  personaSnapshotText?: string;
  witchVoiceSummary?: string;
  readingParagraphs?: string[];
  ritualHint?: string;
  personalityDigest?: string;
  freeQuestion?: string;
  omenSeed?: number;
  omenText?: string;
}

// ============================================================================
// Round Endpoints
// ============================================================================

/**
 * Request to start a new round
 */
export interface RoundStartRequest {
  sessionId: string;
  roundIndex: number;
}

/**
 * Response when a round starts
 */
export interface RoundStartResponse {
  deckId: string;
  cardIds: string[];
  phase: RoundPhase;
}

/**
 * Request to select a card (fear or closer)
 */
export interface CardSelectRequest {
  sessionId: string;
  roundIndex: number;
  cardId: string;
}

/**
 * Response after card selection
 */
export interface CardSelectResponse {
  updatedRound: {
    roundIndex: number;
    deckId: string;
    fearSelections: string[];
    closerSelections: string[];
    phase: RoundPhase;
  };
  phaseComplete: boolean;
  roundComplete: boolean;
}

/**
 * Request to complete a round
 */
export interface RoundCompleteRequest {
  sessionId: string;
  roundIndex: number;
}

/**
 * Response after round completion
 */
export interface RoundCompleteResponse {
  vectorScores: Record<string, number>;
  isFinalRound: boolean;
}

// ============================================================================
// Analysis & Omen Endpoints
// ============================================================================

/**
 * Response after all rounds are complete
 */
export interface TestCompleteResponse {
  vectorScores: Record<string, number>;
  analysisResult: AnalysisResult;
  lightScores?: Record<string, number>; // Light rounds (A, B, C) contribution
  darkScores?: Record<string, number>;  // Dark rounds (D, E, F) contribution
  mode: GameMode;
}

/**
 * Request to submit a free-form question
 */
export interface FreeQuestionRequest {
  sessionId: string;
  question: string;
  classification: Classification;
}

/**
 * Omen data structure
 */
export interface OmenData {
  omen_text: string;
  chosen_template_id: string;
  qrng_value_used: number;
}

/**
 * Response to a free question
 */
export interface FreeQuestionResponse {
  route: ResponseRoute;
  omen?: OmenData;
  safetyResponse?: string;
}

// ============================================================================
// Omen Ask Endpoint (New unified endpoint)
// ============================================================================

/**
 * Request to ask the mirror a question
 */
export interface OmenAskRequest {
  sessionId: string;
  question: string;
  attemptNumber: number; // 1 or 2 (for retry logic)
}

/**
 * Response from the mirror
 */
export interface OmenAskResponse {
  classification: 'relevant' | 'irrelevant_statement' | 'inappropriate_query' | 'harmful_query';
  response_text: string; // Omen text or rejection message
  tone?: 'dark' | 'ambiguous' | 'hopeful'; // For relevant queries
  quantum_seed?: number; // For relevant queries
  allow_retry: boolean; // True if user can ask again
}

// ============================================================================
// Error Response
// ============================================================================

/**
 * Standard error response from backend
 */
export interface ApiErrorResponse {
  detail: string;
}
