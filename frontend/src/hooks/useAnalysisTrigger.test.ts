/**
 * Property-based tests for useAnalysisTrigger hook
 * 
 * Tests the analysis trigger logic using fast-check for property-based testing.
 * 
 * **Feature: yorumajo-frontend, Property 14: All rounds complete triggers analysis**
 * **Validates: Requirements 4.1**
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import fc from 'fast-check';
import { useAnalysisTrigger } from './useAnalysisTrigger';
import { useSessionStore } from '../stores/sessionStore';
import { useUiStore } from '../stores/uiStore';
import { apiService } from '../services/api.service';
import type { GameMode } from '../types/session.types';

// Mock the services and stores
vi.mock('../services/api.service');
vi.mock('../stores/sessionStore');
vi.mock('../stores/uiStore');

describe('useAnalysisTrigger - Property Tests', () => {
  // Mock functions
  let mockSetAnalysis: ReturnType<typeof vi.fn>;
  let mockSetVectorScores: ReturnType<typeof vi.fn>;
  let mockSetLoading: ReturnType<typeof vi.fn>;
  let mockSetError: ReturnType<typeof vi.fn>;
  let mockNavigateToScreen: ReturnType<typeof vi.fn>;
  let mockCompleteTest: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks();

    // Create mock functions
    mockSetAnalysis = vi.fn();
    mockSetVectorScores = vi.fn();
    mockSetLoading = vi.fn();
    mockSetError = vi.fn();
    mockNavigateToScreen = vi.fn();
    mockCompleteTest = vi.fn();

    // Mock useSessionStore
    vi.mocked(useSessionStore).mockReturnValue({
      sessionId: 'test-session-id',
      mode: 'normal' as GameMode,
      currentRoundIndex: 3,
      rounds: [],
      vectorScores: {},
      analysis: null,
      omenText: null,
      setSession: vi.fn(),
      updateRound: vi.fn(),
      setVectorScores: mockSetVectorScores,
      setAnalysis: mockSetAnalysis,
      setOmen: vi.fn(),
      clearSession: vi.fn(),
      incrementRoundIndex: vi.fn(),
    });

    // Mock useUiStore
    vi.mocked(useUiStore).mockReturnValue({
      currentScreen: 'mirror_round',
      isLoading: false,
      error: null,
      currentPhase: 'fear',
      selectedCards: [],
      lockedCards: [],
      isFreeChatUnlocked: false,
      navigateToScreen: mockNavigateToScreen,
      setLoading: mockSetLoading,
      setError: mockSetError,
      setPhase: vi.fn(),
      updateCardState: vi.fn(),
      addSelectedCard: vi.fn(),
      addLockedCard: vi.fn(),
      lockAllCards: vi.fn(),
      resetRoundState: vi.fn(),
      unlockFreeChat: vi.fn(),
      resetUiState: vi.fn(),
    });

    // Mock apiService.completeTest
    mockCompleteTest.mockResolvedValue({
      vectorScores: {
        V1: 2.5,
        V2: -1.0,
        V3: 0.5,
        V4: 1.5,
        V5: -0.5,
        V6: 3.0,
        V7: -2.0,
        V8: 1.0,
      },
      analysisResult: {
        shadow_title: 'Test Shadow',
        persona_snapshot_title: 'Test Persona',
        persona_snapshot_text: 'Test snapshot text',
        reading_paragraphs: ['Paragraph 1', 'Paragraph 2'],
        ritual_hint: 'Test ritual hint',
        personality_digest: 'Test digest',
        factorScores: {
          V1: 2.5,
          V2: -1.0,
          V3: 0.5,
          V4: 1.5,
          V5: -0.5,
          V6: 3.0,
          V7: -2.0,
          V8: 1.0,
        },
        derivedFlags: {
          dominantFactors: ['V6', 'V1'],
          rejectedFactors: ['V7', 'V2'],
          contradictions: [],
          compensations: [],
          surfaceVsShadowTension: 'moderate',
        },
      },
      mode: 'normal' as GameMode,
    });

    vi.mocked(apiService.completeTest).mockImplementation(mockCompleteTest);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Property 14: All rounds complete triggers analysis
   * 
   * For any valid session with all rounds complete (3 for normal, 6 for deep),
   * calling triggerAnalysis should:
   * 1. Call the backend API to complete the test
   * 2. Store the analysis result in the session store
   * 3. Update vector scores
   * 4. Navigate to the interpretation screen
   */
  it('Property 14: All rounds complete triggers analysis', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate random session IDs
        fc.uuid(),
        // Generate random mode (normal or deep)
        fc.constantFrom('normal' as GameMode, 'deep' as GameMode),
        // Generate random round index that indicates completion
        fc.integer({ min: 3, max: 6 }),
        async (sessionId, mode, completedRounds) => {
          // Skip if mode doesn't match completed rounds
          const expectedRounds = mode === 'normal' ? 3 : 6;
          if (completedRounds < expectedRounds) {
            return true; // Skip this test case
          }

          // Update mock store with generated values
          vi.mocked(useSessionStore).mockReturnValue({
            sessionId,
            mode,
            currentRoundIndex: completedRounds,
            rounds: [],
            vectorScores: {},
            analysis: null,
            omenText: null,
            setSession: vi.fn(),
            updateRound: vi.fn(),
            setVectorScores: mockSetVectorScores,
            setAnalysis: mockSetAnalysis,
            setOmen: vi.fn(),
            clearSession: vi.fn(),
            incrementRoundIndex: vi.fn(),
          });

          // Render the hook
          const { result } = renderHook(() => useAnalysisTrigger());

          // Trigger analysis
          await result.current.triggerAnalysis();

          // Wait for async operations to complete
          await waitFor(() => {
            // Verify API was called with correct session ID
            expect(mockCompleteTest).toHaveBeenCalledWith(sessionId);
          });

          // Verify analysis result was stored
          expect(mockSetAnalysis).toHaveBeenCalledWith(
            expect.objectContaining({
              persona_snapshot_title: expect.any(String),
              persona_snapshot_text: expect.any(String),
            })
          );

          // Verify vector scores were updated
          expect(mockSetVectorScores).toHaveBeenCalledWith(
            expect.objectContaining({
              V1: expect.any(Number),
              V2: expect.any(Number),
              V3: expect.any(Number),
              V4: expect.any(Number),
              V5: expect.any(Number),
              V6: expect.any(Number),
              V7: expect.any(Number),
              V8: expect.any(Number),
            })
          );

          // Verify navigation to interpretation screen
          expect(mockNavigateToScreen).toHaveBeenCalledWith('interpretation');

          return true;
        }
      ),
      { numRuns: 100 } // Run 100 iterations as specified in design doc
    );
  });

  /**
   * Unit test: Analysis trigger sets loading state
   */
  it('should set loading state during analysis', async () => {
    const { result } = renderHook(() => useAnalysisTrigger());

    // Trigger analysis
    const promise = result.current.triggerAnalysis();

    // Verify loading was set to true
    await waitFor(() => {
      expect(mockSetLoading).toHaveBeenCalledWith(true);
    });

    // Wait for completion
    await promise;

    // Verify loading was set to false
    expect(mockSetLoading).toHaveBeenCalledWith(false);
  });

  /**
   * Unit test: Analysis trigger handles errors
   */
  it('should handle API errors gracefully', async () => {
    // Mock API to throw error
    const errorMessage = 'API Error: Failed to complete test';
    mockCompleteTest.mockRejectedValueOnce(new Error(errorMessage));

    const { result } = renderHook(() => useAnalysisTrigger());

    // Trigger analysis
    await result.current.triggerAnalysis();

    // Wait for error handling
    await waitFor(() => {
      // Verify error was set
      expect(mockSetError).toHaveBeenCalledWith(errorMessage);
    });

    // Verify loading was cleared
    expect(mockSetLoading).toHaveBeenCalledWith(false);

    // Verify navigation did NOT happen
    expect(mockNavigateToScreen).not.toHaveBeenCalled();
  });

  /**
   * Unit test: Analysis trigger requires session ID
   */
  it('should not trigger analysis without session ID', async () => {
    // Mock store with no session ID
    vi.mocked(useSessionStore).mockReturnValue({
      sessionId: null,
      mode: 'normal' as GameMode,
      currentRoundIndex: 3,
      rounds: [],
      vectorScores: {},
      analysis: null,
      omenText: null,
      setSession: vi.fn(),
      updateRound: vi.fn(),
      setVectorScores: mockSetVectorScores,
      setAnalysis: mockSetAnalysis,
      setOmen: vi.fn(),
      clearSession: vi.fn(),
      incrementRoundIndex: vi.fn(),
    });

    const { result } = renderHook(() => useAnalysisTrigger());

    // Trigger analysis
    await result.current.triggerAnalysis();

    // Verify API was NOT called
    expect(mockCompleteTest).not.toHaveBeenCalled();

    // Verify error was set
    expect(mockSetError).toHaveBeenCalledWith(
      expect.stringContaining('No active session')
    );
  });

  /**
   * Unit test: Analysis trigger requires mode
   */
  it('should not trigger analysis without mode', async () => {
    // Mock store with no mode
    vi.mocked(useSessionStore).mockReturnValue({
      sessionId: 'test-session-id',
      mode: null,
      currentRoundIndex: 3,
      rounds: [],
      vectorScores: {},
      analysis: null,
      omenText: null,
      setSession: vi.fn(),
      updateRound: vi.fn(),
      setVectorScores: mockSetVectorScores,
      setAnalysis: mockSetAnalysis,
      setOmen: vi.fn(),
      clearSession: vi.fn(),
      incrementRoundIndex: vi.fn(),
    });

    const { result } = renderHook(() => useAnalysisTrigger());

    // Trigger analysis
    await result.current.triggerAnalysis();

    // Verify API was NOT called
    expect(mockCompleteTest).not.toHaveBeenCalled();

    // Verify error was set
    expect(mockSetError).toHaveBeenCalledWith(
      expect.stringContaining('No mode set')
    );
  });
});
