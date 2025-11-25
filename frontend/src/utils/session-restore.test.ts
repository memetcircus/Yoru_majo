/**
 * Session Restoration Tests
 * 
 * Property-based tests for session restoration functionality.
 * Tests Properties 46, 47, and 48 from the design document.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import {
  attemptSessionRestore,
  handleSuccessfulRestore,
  handleFailedRestore,
} from './session-restore';
import { storageService } from '../services/storage.service';
import { apiService } from '../services/api.service';
import type { GetSessionResponse } from '../types/api.types';

// Mock the services
vi.mock('../services/storage.service', () => ({
  storageService: {
    getSessionId: vi.fn(),
    saveSessionId: vi.fn(),
    clearSessionId: vi.fn(),
  },
}));

vi.mock('../services/api.service', () => ({
  apiService: {
    getSession: vi.fn(),
  },
}));

describe('Session Restoration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Unit Tests', () => {
    it('should return success false when no session ID is stored', async () => {
      vi.mocked(storageService.getSessionId).mockReturnValue(null);

      const result = await attemptSessionRestore();

      expect(result.success).toBe(false);
      expect(result.session).toBeUndefined();
    });

    it('should return success true when session is restored successfully', async () => {
      const mockSessionId = 'test-session-123';
      const mockSession: GetSessionResponse = {
        sessionId: mockSessionId,
        mode: 'normal',
        currentRoundIndex: 1,
        rounds: [
          {
            roundIndex: 0,
            deckId: 'A',
            cardIds: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
            fearSelections: ['A1', 'A2'],
            closerSelections: ['A3', 'A4'],
            phase: 'complete',
          },
        ],
        vectorScores: { F1: 0.5, F2: 0.3 },
      };

      vi.mocked(storageService.getSessionId).mockReturnValue(mockSessionId);
      vi.mocked(apiService.getSession).mockResolvedValue(mockSession);

      const result = await attemptSessionRestore();

      expect(result.success).toBe(true);
      expect(result.session).toEqual(mockSession);
      expect(apiService.getSession).toHaveBeenCalledWith(mockSessionId);
    });

    it('should clear storage and return failure when API call fails', async () => {
      const mockSessionId = 'invalid-session';
      const mockError = new Error('Session not found');

      vi.mocked(storageService.getSessionId).mockReturnValue(mockSessionId);
      vi.mocked(apiService.getSession).mockRejectedValue(mockError);

      const result = await attemptSessionRestore();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Session not found');
      expect(storageService.clearSessionId).toHaveBeenCalled();
    });

    it('should navigate to mirror_round for incomplete session', () => {
      const mockSession: GetSessionResponse = {
        sessionId: 'test-123',
        mode: 'normal',
        currentRoundIndex: 1,
        rounds: [
          {
            roundIndex: 0,
            deckId: 'A',
            cardIds: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
            fearSelections: ['A1', 'A2'],
            closerSelections: ['A3', 'A4'],
            phase: 'complete',
          },
        ],
        vectorScores: {},
      };

      const result = handleSuccessfulRestore(mockSession);

      expect(result.screen).toBe('mirror_round');
      expect(result.roundIndex).toBe(1);
    });

    it('should navigate to interpretation for complete session with analysis', () => {
      const mockSession: GetSessionResponse = {
        sessionId: 'test-123',
        mode: 'normal',
        currentRoundIndex: 3,
        rounds: [
          {
            roundIndex: 0,
            deckId: 'A',
            cardIds: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
            fearSelections: ['A1', 'A2'],
            closerSelections: ['A3', 'A4'],
            phase: 'complete',
          },
          {
            roundIndex: 1,
            deckId: 'B',
            cardIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'],
            fearSelections: ['B1', 'B2'],
            closerSelections: ['B3', 'B4'],
            phase: 'complete',
          },
          {
            roundIndex: 2,
            deckId: 'C',
            cardIds: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'],
            fearSelections: ['C1', 'C2'],
            closerSelections: ['C3', 'C4'],
            phase: 'complete',
          },
        ],
        vectorScores: {},
        personaSnapshotTitle: 'Test Title',
        personaSnapshotText: 'Test text',
      };

      const result = handleSuccessfulRestore(mockSession);

      expect(result.screen).toBe('interpretation');
    });

    it('should clear storage when handling failed restore', () => {
      handleFailedRestore();
      expect(storageService.clearSessionId).toHaveBeenCalled();
    });
  });

  describe('Property-Based Tests', () => {
    /**
     * **Feature: yorumajo-frontend, Property 46: Page refresh attempts restoration**
     * **Validates: Requirements 12.2**
     * 
     * For any stored session ID, page refresh should attempt to restore
     * the session by calling the backend API.
     */
    it('Property 46: Page refresh attempts restoration', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }), // Generate random session IDs
          async (sessionId) => {
            // Setup: Mock storage to return the session ID
            vi.mocked(storageService.getSessionId).mockReturnValue(sessionId);
            
            // Mock API to return a valid session
            const mockSession: GetSessionResponse = {
              sessionId,
              mode: 'normal',
              currentRoundIndex: 0,
              rounds: [],
              vectorScores: {},
            };
            vi.mocked(apiService.getSession).mockResolvedValue(mockSession);

            // Act: Attempt restoration
            await attemptSessionRestore();

            // Assert: API should be called with the stored session ID
            expect(apiService.getSession).toHaveBeenCalledWith(sessionId);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * **Feature: yorumajo-frontend, Property 47: Successful restoration resumes session**
     * **Validates: Requirements 12.3**
     * 
     * For any valid session returned by the backend, successful restoration
     * should return the session data with success flag true.
     */
    it('Property 47: Successful restoration resumes session', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }), // Session ID
          fc.constantFrom('normal', 'deep'), // Mode
          fc.integer({ min: 0, max: 5 }), // Current round index
          async (sessionId, mode, currentRoundIndex) => {
            // Setup: Mock storage and API
            vi.mocked(storageService.getSessionId).mockReturnValue(sessionId);
            
            const mockSession: GetSessionResponse = {
              sessionId,
              mode: mode as 'normal' | 'deep',
              currentRoundIndex,
              rounds: [],
              vectorScores: {},
            };
            vi.mocked(apiService.getSession).mockResolvedValue(mockSession);

            // Act: Attempt restoration
            const result = await attemptSessionRestore();

            // Assert: Should succeed and return session data
            expect(result.success).toBe(true);
            expect(result.session).toEqual(mockSession);
            expect(result.session?.sessionId).toBe(sessionId);
            expect(result.session?.mode).toBe(mode);
            expect(result.session?.currentRoundIndex).toBe(currentRoundIndex);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * **Feature: yorumajo-frontend, Property 48: Failed restoration clears storage**
     * **Validates: Requirements 12.4**
     * 
     * For any session ID that fails to restore (API error), the storage
     * should be cleared and success should be false.
     */
    it('Property 48: Failed restoration clears storage', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 100 }), // Session ID
          fc.string({ minLength: 1, maxLength: 100 }), // Error message
          async (sessionId, errorMessage) => {
            // Setup: Mock storage to return session ID
            vi.mocked(storageService.getSessionId).mockReturnValue(sessionId);
            
            // Mock API to fail
            vi.mocked(apiService.getSession).mockRejectedValue(new Error(errorMessage));

            // Act: Attempt restoration
            const result = await attemptSessionRestore();

            // Assert: Should fail and clear storage
            expect(result.success).toBe(false);
            expect(result.error).toBe(errorMessage);
            expect(storageService.clearSessionId).toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Additional property: No stored session ID should not call API
     * 
     * When there is no stored session ID, the restoration should fail
     * immediately without calling the backend API.
     */
    it('Property: No stored session ID skips API call', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.constant(null), // No session ID
          async () => {
            // Setup: Mock storage to return null
            vi.mocked(storageService.getSessionId).mockReturnValue(null);

            // Act: Attempt restoration
            const result = await attemptSessionRestore();

            // Assert: Should fail without calling API
            expect(result.success).toBe(false);
            expect(apiService.getSession).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Additional property: Successful restore determines correct screen
     * 
     * For any valid session, handleSuccessfulRestore should determine
     * the correct screen to navigate to based on session state.
     */
    it('Property: Successful restore determines correct screen', () => {
      fc.assert(
        fc.property(
          fc.string({ minLength: 1, maxLength: 100 }), // Session ID
          fc.constantFrom('normal', 'deep'), // Mode
          (sessionId, mode) => {
            const totalRounds = mode === 'normal' ? 3 : 6;
            
            // Generate valid completed rounds count (0 to totalRounds)
            const completedRounds = fc.sample(fc.integer({ min: 0, max: totalRounds }), 1)[0];
            
            // Generate valid current round index (0 to totalRounds-1)
            const currentRoundIndex = fc.sample(fc.integer({ min: 0, max: totalRounds - 1 }), 1)[0];
            
            const hasAnalysis = completedRounds >= totalRounds;

            const mockSession: GetSessionResponse = {
              sessionId,
              mode: mode as 'normal' | 'deep',
              currentRoundIndex,
              rounds: Array.from({ length: completedRounds }, (_, i) => ({
                roundIndex: i,
                deckId: String.fromCharCode(65 + i), // A, B, C, etc.
                cardIds: [],
                fearSelections: [],
                closerSelections: [],
                phase: 'complete' as const,
              })),
              vectorScores: {},
              personaSnapshotTitle: hasAnalysis ? 'Test Title' : undefined,
            };

            const result = handleSuccessfulRestore(mockSession);

            // Should navigate to interpretation if analysis is complete
            if (hasAnalysis && mockSession.personaSnapshotTitle) {
              expect(result.screen).toBe('interpretation');
            } else {
              // Otherwise, should navigate to mirror round
              expect(result.screen).toBe('mirror_round');
              expect(result.roundIndex).toBe(currentRoundIndex);
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
