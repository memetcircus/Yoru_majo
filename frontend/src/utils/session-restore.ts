/**
 * Session Restoration Utility
 * 
 * Handles session restoration logic on app load.
 * Attempts to restore session from backend using stored session ID.
 * 
 * Requirements: 12.2, 12.3, 12.4
 */

import { storageService } from '../services/storage.service';
import { apiService } from '../services/api.service';
import type { GetSessionResponse } from '../types/api.types';

export interface SessionRestoreResult {
  success: boolean;
  session?: GetSessionResponse;
  error?: string;
}

/**
 * Attempt to restore session on app load
 * 
 * Requirement 12.2: Page refresh attempts restoration
 * Requirement 12.3: Successful restoration resumes session
 * Requirement 12.4: Failed restoration clears storage
 * 
 * @returns Result object with success flag and session data or error
 */
export async function attemptSessionRestore(): Promise<SessionRestoreResult> {
  try {
    // Get stored session ID
    const sessionId = storageService.getSessionId();

    // No stored session ID - this is a fresh start
    if (!sessionId) {
      console.log('[SessionRestore] No stored session ID found');
      return { success: false };
    }

    console.log('[SessionRestore] Found stored session ID, attempting restoration:', sessionId);

    // Attempt to fetch session from backend
    const session = await apiService.getSession(sessionId);

    // Successful restoration
    console.log('[SessionRestore] Session restored successfully:', session);
    return {
      success: true,
      session,
    };
  } catch (error) {
    // Restoration failed - clear storage and return to splash
    console.error('[SessionRestore] Session restoration failed:', error);
    
    // Clear the invalid session ID from storage
    storageService.clearSessionId();
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Handle successful session restoration
 * Updates application state to resume from current round
 * 
 * @param session - Restored session data
 * @returns Object with screen to navigate to and round info
 */
export function handleSuccessfulRestore(session: GetSessionResponse): {
  screen: 'mirror_round' | 'interpretation' | 'final_omen';
  roundIndex?: number;
} {
  // Determine which screen to navigate to based on session state
  
  // If all rounds are complete, go to interpretation
  const totalRounds = session.mode === 'normal' ? 3 : 6;
  const completedRounds = session.rounds.filter(r => r.phase === 'complete').length;
  
  if (completedRounds === totalRounds) {
    // All rounds complete - check if analysis is done
    if (session.personaSnapshotTitle) {
      // Analysis complete - go to interpretation or omen
      return { screen: 'interpretation' };
    }
  }
  
  // Resume from current round
  return {
    screen: 'mirror_round',
    roundIndex: session.currentRoundIndex,
  };
}

/**
 * Handle failed session restoration
 * Clears storage and returns user to splash screen
 */
export function handleFailedRestore(): void {
  console.log('[SessionRestore] Clearing storage and returning to splash screen');
  storageService.clearSessionId();
}
