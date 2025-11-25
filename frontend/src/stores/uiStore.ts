/**
 * UI state management store using Zustand.
 * Manages screen navigation, loading states, errors, and card selection UI state.
 * 
 * Requirements: 1.4, 2.4, 2.6, 4.7
 */

import { create } from "zustand";
import type { RoundPhase } from "../types/session.types";

/**
 * Screen identifiers for navigation
 */
export type ScreenId =
  | "splash"
  | "mirror_round"
  | "transition"
  | "analysis_loading"
  | "interpretation"
  | "final_omen";

/**
 * UI store state interface
 */
interface UiStore {
  // Screen navigation
  currentScreen: ScreenId;

  // Loading and error states
  isLoading: boolean;
  error: string | null;

  // Round UI state
  currentPhase: RoundPhase;
  selectedCards: string[];
  lockedCards: string[];

  // Free chat unlock state
  isFreeChatUnlocked: boolean;

  // Actions
  navigateToScreen: (screen: ScreenId) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setPhase: (phase: RoundPhase) => void;
  updateCardState: (
    selectedCards: string[],
    lockedCards: string[]
  ) => void;
  addSelectedCard: (cardId: string) => void;
  addLockedCard: (cardId: string) => void;
  lockAllCards: (cardIds: string[]) => void;
  resetRoundState: () => void;
  unlockFreeChat: () => void;
  resetUiState: () => void;
}

/**
 * Initial state for the UI store
 */
const initialState = {
  currentScreen: "splash" as ScreenId,
  isLoading: false,
  error: null,
  currentPhase: "fear" as RoundPhase,
  selectedCards: [],
  lockedCards: [],
  isFreeChatUnlocked: false,
};

/**
 * UI store
 * 
 * Manages all UI-related state including:
 * - Current screen/route
 * - Loading indicators
 * - Error messages
 * - Round phase (fear/closer/complete)
 * - Card selection state (selected, locked)
 * - Free chat unlock status
 */
export const useUiStore = create<UiStore>((set) => ({
  ...initialState,

  /**
   * Navigate to a different screen
   */
  navigateToScreen: (screen) =>
    set({
      currentScreen: screen,
      error: null, // Clear errors on navigation
    }),

  /**
   * Set loading state
   */
  setLoading: (isLoading) =>
    set({
      isLoading,
    }),

  /**
   * Set error message
   */
  setError: (error) =>
    set({
      error,
      isLoading: false, // Clear loading on error
    }),

  /**
   * Set current round phase
   */
  setPhase: (phase) =>
    set({
      currentPhase: phase,
    }),

  /**
   * Update card state (selected and locked cards)
   */
  updateCardState: (selectedCards, lockedCards) =>
    set({
      selectedCards,
      lockedCards,
    }),

  /**
   * Add a card to selected cards
   */
  addSelectedCard: (cardId) =>
    set((state) => ({
      selectedCards: [...state.selectedCards, cardId],
    })),

  /**
   * Add a card to locked cards
   */
  addLockedCard: (cardId) =>
    set((state) => ({
      lockedCards: [...state.lockedCards, cardId],
    })),

  /**
   * Lock all cards (e.g., when round is complete)
   */
  lockAllCards: (cardIds) =>
    set({
      lockedCards: cardIds,
      currentPhase: "complete",
    }),

  /**
   * Reset round state for a new round
   */
  resetRoundState: () =>
    set({
      currentPhase: "fear",
      selectedCards: [],
      lockedCards: [],
    }),

  /**
   * Unlock free chat after persona snapshot is read
   */
  unlockFreeChat: () =>
    set({
      isFreeChatUnlocked: true,
    }),

  /**
   * Reset all UI state (e.g., on new session)
   */
  resetUiState: () =>
    set(initialState),
}));
