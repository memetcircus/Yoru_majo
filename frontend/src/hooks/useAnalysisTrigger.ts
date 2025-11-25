/**
 * useAnalysisTrigger hook
 * 
 * Handles triggering the psychological analysis after all rounds are complete.
 * Calls the backend API to complete the test and stores the analysis result.
 * 
 * Requirements: 4.1
 */

import { useState, useCallback } from 'react';
import { apiService } from '../services/api.service';
import { useSessionStore } from '../stores/sessionStore';
import { useUiStore } from '../stores/uiStore';

export interface UseAnalysisTriggerResult {
  triggerAnalysis: () => Promise<void>;
  isAnalyzing: boolean;
  analysisError: string | null;
}

/**
 * Hook for triggering psychological analysis after all rounds complete
 * 
 * @returns Object with triggerAnalysis function, loading state, and error state
 */
export const useAnalysisTrigger = (): UseAnalysisTriggerResult => {
  const { sessionId, mode, setAnalysis, setVectorScores } = useSessionStore();
  const { setLoading, setError, navigateToScreen } = useUiStore();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  /**
   * Trigger the analysis by calling the backend API
   * 
   * This should be called after all rounds for the current mode are complete:
   * - Normal mode: 3 rounds
   * - Deep mode: 6 rounds
   */
  const triggerAnalysis = useCallback(async () => {
    if (!sessionId) {
      const error = 'Cannot trigger analysis: No active session';
      console.error(error);
      setAnalysisError(error);
      setError(error);
      return;
    }

    if (!mode) {
      const error = 'Cannot trigger analysis: No mode set';
      console.error(error);
      setAnalysisError(error);
      setError(error);
      return;
    }

    try {
      setIsAnalyzing(true);
      setLoading(true);
      setAnalysisError(null);

      console.log(`[useAnalysisTrigger] Triggering analysis for session ${sessionId} (${mode} mode)`);

      // Call backend API to complete test and get analysis
      const response = await apiService.completeTest(sessionId);

      console.log('[useAnalysisTrigger] Analysis complete:', response);

      // Store analysis result in session store
      setAnalysis(response.analysisResult);

      // Update vector scores (final scores after all rounds)
      setVectorScores(response.vectorScores);

      // Navigate to interpretation screen
      navigateToScreen('interpretation');

      console.log('[useAnalysisTrigger] Navigated to interpretation screen');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to complete analysis';
      console.error('[useAnalysisTrigger] Analysis failed:', error);
      setAnalysisError(errorMessage);
      setError(errorMessage);
    } finally {
      setIsAnalyzing(false);
      setLoading(false);
    }
  }, [sessionId, mode, setAnalysis, setVectorScores, setLoading, setError, navigateToScreen]);

  return {
    triggerAnalysis,
    isAnalyzing,
    analysisError,
  };
};
