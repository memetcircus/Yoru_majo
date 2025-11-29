/**
 * Session-related type definitions for Yoru Majo frontend.
 * These types mirror the backend session state structure.
 */

/**
 * Game mode selection
 */
export type GameMode = "normal" | "deep";

/**
 * Round phase during card selection
 */
export type RoundPhase = "fear" | "closer" | "complete";

/**
 * Card selection with tag
 */
export interface CardSelection {
  cardId: string;
  tag: "fear" | "closer";
}

/**
 * Data for a single round of the ritual
 */
export interface RoundData {
  roundIndex: number;
  deckId: string; // A, B, C, D, E, or F
  cardIds: string[]; // Card IDs for this round
  fearSelections: string[];
  closerSelections: string[];
  phase: RoundPhase;
}

/**
 * Vector scores for psychological factors V1-V8
 */
export interface VectorScores {
  V1: number;
  V2: number;
  V3: number;
  V4: number;
  V5: number;
  V6: number;
  V7: number;
  V8: number;
  // Breakdown for deep mode analysis
  light_scores?: Record<string, number>;
  dark_scores?: Record<string, number>;
}

/**
 * Structured shadow interpretation built from vector scores
 */
export interface ShadowProfile {
  dominantFactors: string[];
  rejectedFactors: string[];
  contradictions: string[];
  compensations: string[];
  surfaceVsShadowTension?: string;
}

/**
 * Analysis result from test completion
 */
export interface AnalysisResult {
  shadow_title: string;
  persona_snapshot_title: string;
  persona_snapshot_text: string;
  witch_voice_summary?: string; // Optional: shortened version for TTS
  reading_paragraphs: string[];
  ritual_hint: string;
  personality_digest: string;
  factorScores: Record<string, number>;
  derivedFlags: DerivedFlags;
  lightScores?: Record<string, number>; // Light rounds (A, B, C) contribution
  darkScores?: Record<string, number>;  // Dark rounds (D, E, F) contribution
}

/**
 * Derived flags from analysis
 */
export interface DerivedFlags {
  dominantFactors: string[];
  rejectedFactors: string[];
  contradictions: string[];
  compensations: string[];
  surfaceVsShadowTension: string;
}

/**
 * Complete session state for a ritual run
 */
export interface SessionState {
  sessionId: string;
  mode: GameMode;
  currentRoundIndex: number;
  rounds: RoundData[];
  vectorScores: VectorScores;
  shadowProfile?: ShadowProfile;
  
  // Analysis results (populated after testCompleted)
  personaSnapshotTitle?: string;
  personaSnapshotText?: string;
  readingParagraphs?: string[];
  ritualHint?: string;
  personalityDigest?: string;
  
  // Free question and omen
  freeQuestion?: string;
  omenSeed?: number;
  omenText?: string;
}
