/**
 * Session state management store using Zustand.
 * Manages session data, rounds, vector scores, analysis results, and omen.
 * 
 * Requirements: 8.4
 */

import { create } from "zustand";
import type {
  GameMode,
  RoundData,
  AnalysisResult,
} from "../types/session.types";

/**
 * Session store state interface
 */
interface SessionStore {
  // Session data
  sessionId: string | null;
  mode: GameMode | null;
  currentRoundIndex: number;
  rounds: RoundData[];
  vectorScores: Record<string, number>;

  // Analysis results
  analysis: AnalysisResult | null;
  omenText: string | null;

  // Actions
  setSession: (
    sessionId: string,
    mode: GameMode,
    currentRoundIndex: number
  ) => void;
  updateRound: (roundData: RoundData) => void;
  setVectorScores: (scores: Record<string, number>) => void;
  setAnalysis: (analysis: AnalysisResult) => void;
  setOmen: (omenText: string) => void;
  clearSession: () => void;
  incrementRoundIndex: () => void;
}

/**
 * Initial state for the session store
 */
const initialState = {
  sessionId: null,
  mode: null,
  currentRoundIndex: 0,
  rounds: [],
  vectorScores: {},
  analysis: null,
  omenText: null,
};

/**
 * Session store
 * 
 * Stores all session-related data including:
 * - Session ID and mode
 * - Current round index
 * - Round data (selections, phase)
 * - Vector scores (F1-F8)
 * - Analysis result (persona snapshot, reading, etc.)
 * - Omen text
 */
export const useSessionStore = create<SessionStore>((set) => ({
  ...initialState,

  /**
   * Set session data after starting a new session
   */
  setSession: (sessionId, mode, currentRoundIndex) =>
    set({
      sessionId,
      mode,
      currentRoundIndex,
      rounds: [],
      vectorScores: {},
      analysis: null,
      omenText: null,
    }),

  /**
   * Update or add round data
   * If round exists, update it; otherwise add it
   */
  updateRound: (roundData) =>
    set((state) => {
      const existingIndex = state.rounds.findIndex(
        (r) => r.roundIndex === roundData.roundIndex
      );

      if (existingIndex >= 0) {
        // Update existing round
        const updatedRounds = [...state.rounds];
        updatedRounds[existingIndex] = roundData;
        return { rounds: updatedRounds };
      } else {
        // Add new round
        return { rounds: [...state.rounds, roundData] };
      }
    }),

  /**
   * Set vector scores after round completion or analysis
   */
  setVectorScores: (scores) =>
    set({
      vectorScores: scores,
    }),

  /**
   * Set analysis result after test completion
   */
  setAnalysis: (analysis) =>
    set({
      analysis,
    }),

  /**
   * Set omen text after free question response
   */
  setOmen: (omenText) =>
    set({
      omenText,
    }),

  /**
   * Clear all session data (e.g., on session end or error)
   */
  clearSession: () =>
    set(initialState),

  /**
   * Increment current round index
   */
  incrementRoundIndex: () =>
    set((state) => ({
      currentRoundIndex: state.currentRoundIndex + 1,
    })),
}));

/**
 * Helper function to check if all rounds are complete for the current mode
 */
export const isAllRoundsComplete = (): boolean => {
  const state = useSessionStore.getState();
  if (!state.mode) return false;
  
  const totalRounds = state.mode === 'normal' ? 3 : 6;
  return state.currentRoundIndex >= totalRounds;
};

/**
 * Helper function to get the total number of rounds for the current mode
 */
export const getTotalRounds = (): number => {
  const state = useSessionStore.getState();
  if (!state.mode) return 0;
  return state.mode === 'normal' ? 3 : 6;
};
