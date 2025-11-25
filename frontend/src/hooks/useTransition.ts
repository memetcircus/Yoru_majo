/**
 * useTransition Hook
 * 
 * Handles transition logic between rounds and to interpretation screen.
 * Checks if more rounds remain and navigates accordingly.
 * 
 * Requirements: 3.3
 */

import { useCallback } from 'react';
import { useSessionStore, isAllRoundsComplete } from '../stores/sessionStore';
import { useUiStore } from '../stores/uiStore';
import { audioService } from '../services/audio.service';

/**
 * Hook for managing round transitions
 * 
 * Provides logic to:
 * - Check if more rounds remain
 * - Navigate to next round or interpretation screen
 * - Load next round's cards
 * - Reset phase to fear
 * - Play appropriate round intro voice
 */
export const useTransition = () => {
  const { mode, currentRoundIndex, incrementRoundIndex } = useSessionStore();
  const { navigateToScreen, resetRoundState } = useUiStore();

  /**
   * Handle transition completion
   * Determines whether to load next round or go to interpretation
   */
  const handleTransitionComplete = useCallback(() => {
    // Check if all rounds are complete
    const allComplete = isAllRoundsComplete();

    if (allComplete) {
      // All rounds complete - navigate to interpretation screen
      console.log('[useTransition] All rounds complete, navigating to interpretation');
      navigateToScreen('interpretation');
    } else {
      // More rounds remain - increment round index and navigate to next round
      console.log('[useTransition] Loading next round');
      
      // Increment round index
      incrementRoundIndex();
      
      // Reset round UI state (phase to fear, clear selections)
      resetRoundState();
      
      // Navigate back to mirror round screen
      navigateToScreen('mirror_round');
      
      // Play round intro voice based on mode
      playRoundIntroVoice();
    }
  }, [isAllRoundsComplete, incrementRoundIndex, resetRoundState, navigateToScreen, mode]);

  /**
   * Play round intro voice clip based on current mode
   */
  const playRoundIntroVoice = useCallback(() => {
    if (!mode) return;

    // Select voice category based on mode
    const voiceCategory = mode === 'normal' 
      ? 'voice/normal/ym_round_normal_01.mp3' 
      : 'voice/deep/ym_deep_intro_01.mp3';

    // Play voice clip
    audioService.playVoice(voiceCategory);
    
    console.log(`[useTransition] Playing ${mode} mode round intro voice`);
  }, [mode]);

  /**
   * Get the next round index (for display purposes)
   */
  const getNextRoundIndex = useCallback(() => {
    return currentRoundIndex + 1;
  }, [currentRoundIndex]);

  /**
   * Check if there are more rounds remaining
   */
  const hasMoreRounds = useCallback(() => {
    return !isAllRoundsComplete();
  }, [isAllRoundsComplete]);

  return {
    handleTransitionComplete,
    getNextRoundIndex,
    hasMoreRounds,
  };
};
