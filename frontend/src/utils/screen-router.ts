/**
 * Screen Router Utility
 * 
 * Implements screen state machine and handles screen transitions based on conditions.
 * 
 * Requirements: 1.4, 3.3, 4.1, 5.1
 */

import type { ScreenId } from '../stores/uiStore';
import type { GameMode } from '../types/session.types';

/**
 * Screen transition definition
 */
export interface ScreenTransition {
  from: ScreenId;
  to: ScreenId;
  condition: (context: ScreenContext) => boolean;
}

/**
 * Context object passed to transition conditions
 */
export interface ScreenContext {
  sessionId: string | null;
  mode: GameMode | null;
  currentRoundIndex: number;
  totalRounds: number;
  currentPhase: 'fear' | 'closer' | 'complete';
  isFreeChatUnlocked: boolean;
  hasAnalysis: boolean;
}

/**
 * Screen transition rules
 * 
 * Defines the state machine for screen navigation:
 * splash -> mirror_round -> transition -> (mirror_round | interpretation) -> final_omen
 */
export const screenTransitions: ScreenTransition[] = [
  // From splash to first mirror round after mode selection
  {
    from: 'splash',
    to: 'mirror_round',
    condition: (ctx) => ctx.sessionId !== null && ctx.mode !== null,
  },

  // From mirror round to transition after round completion
  {
    from: 'mirror_round',
    to: 'transition',
    condition: (ctx) => ctx.currentPhase === 'complete',
  },

  // From transition to next mirror round if more rounds remain
  {
    from: 'transition',
    to: 'mirror_round',
    condition: (ctx) => ctx.currentRoundIndex < ctx.totalRounds,
  },

  // From transition to interpretation after all rounds complete
  {
    from: 'transition',
    to: 'interpretation',
    condition: (ctx) => ctx.currentRoundIndex >= ctx.totalRounds,
  },

  // From interpretation to final omen after free chat is unlocked
  {
    from: 'interpretation',
    to: 'final_omen',
    condition: (ctx) => ctx.isFreeChatUnlocked,
  },
];

/**
 * Get the next screen based on current screen and context
 * 
 * @param currentScreen - Current screen ID
 * @param context - Screen context with session and UI state
 * @returns Next screen ID or null if no valid transition
 */
export function getNextScreen(
  currentScreen: ScreenId,
  context: ScreenContext
): ScreenId | null {
  // Find all transitions from current screen
  const possibleTransitions = screenTransitions.filter(
    (t) => t.from === currentScreen
  );

  // Find first transition whose condition is met
  for (const transition of possibleTransitions) {
    if (transition.condition(context)) {
      return transition.to;
    }
  }

  // No valid transition found
  return null;
}

/**
 * Check if a transition from one screen to another is valid
 * 
 * @param from - Source screen
 * @param to - Target screen
 * @param context - Screen context
 * @returns True if transition is valid
 */
export function isValidTransition(
  from: ScreenId,
  to: ScreenId,
  context: ScreenContext
): boolean {
  const transition = screenTransitions.find(
    (t) => t.from === from && t.to === to
  );

  if (!transition) {
    return false;
  }

  return transition.condition(context);
}

/**
 * Get all possible next screens from current screen
 * 
 * @param currentScreen - Current screen ID
 * @returns Array of possible next screen IDs
 */
export function getPossibleNextScreens(currentScreen: ScreenId): ScreenId[] {
  return screenTransitions
    .filter((t) => t.from === currentScreen)
    .map((t) => t.to);
}

/**
 * Build screen context from store state
 * Helper function to create context object from Zustand stores
 * 
 * @param sessionState - Session store state
 * @param uiState - UI store state
 * @returns Screen context object
 */
export function buildScreenContext(
  sessionState: {
    sessionId: string | null;
    mode: GameMode | null;
    currentRoundIndex: number;
    analysis: any;
  },
  uiState: {
    currentPhase: 'fear' | 'closer' | 'complete';
    isFreeChatUnlocked: boolean;
  }
): ScreenContext {
  const totalRounds = sessionState.mode === 'normal' ? 3 : sessionState.mode === 'deep' ? 6 : 0;

  return {
    sessionId: sessionState.sessionId,
    mode: sessionState.mode,
    currentRoundIndex: sessionState.currentRoundIndex,
    totalRounds,
    currentPhase: uiState.currentPhase,
    isFreeChatUnlocked: uiState.isFreeChatUnlocked,
    hasAnalysis: sessionState.analysis !== null,
  };
}
