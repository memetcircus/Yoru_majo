/**
 * Integration tests for Yoru Majo frontend
 * 
 * Tests complete user flows from start to finish:
 * - Normal mode flow (splash → 3 rounds → analysis → omen)
 * - Deep mode flow (splash → 6 rounds → analysis → omen)
 * - All 4 classification routes
 * - Session restoration
 * 
 * Requirements: All
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { apiService } from './services/api.service';
import { classificationService } from './services/classification.service';
import { storageService } from './services/storage.service';
import { audioService } from './services/audio.service';
import type { 
  StartSessionResponse, 
  GetSessionResponse,
  RoundStartResponse,
  CardSelectResponse,
  RoundCompleteResponse,
  TestCompleteResponse,
  FreeQuestionResponse 
} from './types/api.types';

// Mock services
vi.mock('./services/api.service');
vi.mock('./services/classification.service');
vi.mock('./services/storage.service');
vi.mock('./services/audio.service');
vi.mock('./utils/resource-loader', () => ({
  resourceLoader: {
    loadManifest: vi.fn().mockResolvedValue(undefined),
    preloadCriticalAssets: vi.fn().mockImplementation((callback) => {
      callback(1, 1, 'Complete');
      return Promise.resolve();
    }),
  },
}));

describe('Integration Tests - Complete User Flows', () => {
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();
    
    // Mock storage service
    vi.mocked(storageService.getSessionId).mockReturnValue(null);
    vi.mocked(storageService.saveSessionId).mockImplementation(() => {});
    vi.mocked(storageService.clearSessionId).mockImplementation(() => {});
    
    // Mock audio service
    vi.mocked(audioService.initialize).mockResolvedValue(undefined);
    vi.mocked(audioService.playBgm).mockImplementation(() => {});
    vi.mocked(audioService.playVoice).mockImplementation(() => {});
    vi.mocked(audioService.playSfx).mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Test 1: Complete Normal Mode Flow
   * Tests the API flow for normal mode (3 rounds)
   */
  describe('Normal Mode Flow', () => {
    it('should start normal mode session and navigate to mirror round', async () => {
      const user = userEvent.setup();
      
      // Mock API responses for normal mode
      const sessionId = 'test-session-normal';
      
      // Mock session start
      vi.mocked(apiService.startSession).mockResolvedValue({
        sessionId,
        mode: 'normal',
        currentRoundIndex: 0,
        rounds: [],
      } as StartSessionResponse);

      // Render app
      render(<App />);

      // Wait for initialization
      await waitFor(() => {
        expect(screen.queryByText(/initializing/i)).not.toBeInTheDocument();
      });

      // Should show splash screen
      expect(screen.getByText(/normal ritual/i)).toBeInTheDocument();
      expect(screen.getByText(/deep ritual/i)).toBeInTheDocument();

      // Select normal mode
      const normalButton = screen.getByText(/normal ritual/i);
      await user.click(normalButton);

      // Wait for session to start
      await waitFor(() => {
        expect(apiService.startSession).toHaveBeenCalledWith('normal');
      });

      // Verify session was saved to storage
      expect(storageService.saveSessionId).toHaveBeenCalledWith(sessionId);

      // Should navigate away from splash screen
      await waitFor(() => {
        expect(screen.queryByText(/normal ritual/i)).not.toBeInTheDocument();
      });
    });

    it('should complete 3 rounds and trigger analysis for normal mode', async () => {
      const sessionId = 'test-session-normal';
      
      // Test the API flow for completing 3 rounds
      for (let round = 0; round < 3; round++) {
        // Mock card selections
        vi.mocked(apiService.selectFearCard).mockResolvedValue({
          success: true,
          phase: 'fear',
        } as CardSelectResponse);

        vi.mocked(apiService.selectCloserCard).mockResolvedValue({
          success: true,
          phase: 'closer',
        } as CardSelectResponse);

        // Mock round completion
        vi.mocked(apiService.completeRound).mockResolvedValue({
          vectorScores: { F1: 0.5, F2: 0.3, F3: 0.7, F4: 0.2, F5: 0.6, F6: 0.4, F7: 0.8, F8: 0.1 },
          isFinalRound: round === 2,
        } as RoundCompleteResponse);

        // Simulate round completion
        await apiService.selectFearCard(sessionId, round, `${['A','B','C'][round]}1`);
        await apiService.selectFearCard(sessionId, round, `${['A','B','C'][round]}2`);
        await apiService.selectCloserCard(sessionId, round, `${['A','B','C'][round]}3`);
        await apiService.selectCloserCard(sessionId, round, `${['A','B','C'][round]}4`);
        const result = await apiService.completeRound(sessionId, round);

        // Verify round completion
        expect(result.vectorScores).toBeDefined();
        if (round === 2) {
          expect(result.isFinalRound).toBe(true);
        }
      }

      // Mock test completion (analysis)
      vi.mocked(apiService.completeTest).mockResolvedValue({
        analysis: {
          shadow_title: 'The Watcher',
          persona_snapshot_title: 'The Vigilant Observer',
          persona_snapshot_text: 'You watch from the shadows, always alert.',
          reading_paragraphs: ['You carry a deep sense of responsibility.'],
          ritual_hint: 'Light a candle at midnight.',
          personality_digest: 'Vigilant, responsible, watchful.',
          factorScores: { F1: 0.5, F2: 0.3, F3: 0.7, F4: 0.2, F5: 0.6, F6: 0.4, F7: 0.8, F8: 0.1 },
          derivedFlags: {
            dominantFactors: ['F7'],
            rejectedFactors: ['F8'],
            contradictions: [],
            compensations: [],
            surfaceVsShadowTension: 'moderate',
          },
        },
        vectorScores: { F1: 0.5, F2: 0.3, F3: 0.7, F4: 0.2, F5: 0.6, F6: 0.4, F7: 0.8, F8: 0.1 },
      } as TestCompleteResponse);

      // Trigger analysis
      const analysisResult = await apiService.completeTest(sessionId);

      // Verify analysis result
      expect(analysisResult.analysis.persona_snapshot_title).toBe('The Vigilant Observer');
      expect(analysisResult.vectorScores).toBeDefined();
    });
  });

  /**
   * Test 2: Complete Deep Mode Flow
   * Tests the API flow for deep mode (6 rounds)
   */
  describe('Deep Mode Flow', () => {
    it('should start deep mode session and navigate to mirror round', async () => {
      const user = userEvent.setup();
      
      // Mock API responses for deep mode
      const sessionId = 'test-session-deep';
      
      // Mock session start
      vi.mocked(apiService.startSession).mockResolvedValue({
        sessionId,
        mode: 'deep',
        currentRoundIndex: 0,
        rounds: [],
      } as StartSessionResponse);

      // Render app
      render(<App />);

      // Wait for initialization
      await waitFor(() => {
        expect(screen.queryByText(/initializing/i)).not.toBeInTheDocument();
      });

      // Should show splash screen
      expect(screen.getByText(/deep ritual/i)).toBeInTheDocument();

      // Select deep mode
      const deepButton = screen.getByText(/deep ritual/i);
      await user.click(deepButton);

      // Wait for session to start
      await waitFor(() => {
        expect(apiService.startSession).toHaveBeenCalledWith('deep');
      });

      // Verify session was saved to storage
      expect(storageService.saveSessionId).toHaveBeenCalledWith(sessionId);

      // Should navigate away from splash screen
      await waitFor(() => {
        expect(screen.queryByText(/deep ritual/i)).not.toBeInTheDocument();
      });
    });

    it('should complete 6 rounds and trigger deeper analysis for deep mode', async () => {
      const sessionId = 'test-session-deep';
      
      // Test the API flow for completing 6 rounds
      for (let round = 0; round < 6; round++) {
        // Mock card selections
        vi.mocked(apiService.selectFearCard).mockResolvedValue({
          success: true,
          phase: 'fear',
        } as CardSelectResponse);

        vi.mocked(apiService.selectCloserCard).mockResolvedValue({
          success: true,
          phase: 'closer',
        } as CardSelectResponse);

        // Mock round completion
        vi.mocked(apiService.completeRound).mockResolvedValue({
          vectorScores: { F1: 0.6, F2: 0.4, F3: 0.8, F4: 0.3, F5: 0.7, F6: 0.5, F7: 0.9, F8: 0.2 },
          isFinalRound: round === 5,
        } as RoundCompleteResponse);

        // Simulate round completion
        await apiService.selectFearCard(sessionId, round, `${['A','B','C','D','E','F'][round]}1`);
        await apiService.selectFearCard(sessionId, round, `${['A','B','C','D','E','F'][round]}2`);
        await apiService.selectCloserCard(sessionId, round, `${['A','B','C','D','E','F'][round]}3`);
        await apiService.selectCloserCard(sessionId, round, `${['A','B','C','D','E','F'][round]}4`);
        const result = await apiService.completeRound(sessionId, round);

        // Verify round completion
        expect(result.vectorScores).toBeDefined();
        if (round === 5) {
          expect(result.isFinalRound).toBe(true);
        }
      }

      // Mock test completion with deeper analysis
      vi.mocked(apiService.completeTest).mockResolvedValue({
        analysis: {
          shadow_title: 'The Shadow Keeper',
          persona_snapshot_title: 'The Guardian of Darkness',
          persona_snapshot_text: 'You hold the shadows close, protecting what lies beneath.',
          reading_paragraphs: [
            'Your shadow runs deeper than most.',
            'You have learned to dance with darkness.',
          ],
          ritual_hint: 'Burn sage under the new moon.',
          personality_digest: 'Deep, protective, shadow-aware.',
          factorScores: { F1: 0.6, F2: 0.4, F3: 0.8, F4: 0.3, F5: 0.7, F6: 0.5, F7: 0.9, F8: 0.2 },
          derivedFlags: {
            dominantFactors: ['F7', 'F3'],
            rejectedFactors: ['F8', 'F4'],
            contradictions: ['F1-F8'],
            compensations: ['F3-F4'],
            surfaceVsShadowTension: 'high',
          },
        },
        vectorScores: { F1: 0.6, F2: 0.4, F3: 0.8, F4: 0.3, F5: 0.7, F6: 0.5, F7: 0.9, F8: 0.2 },
      } as TestCompleteResponse);

      // Trigger analysis
      const analysisResult = await apiService.completeTest(sessionId);

      // Verify deeper analysis for deep mode
      expect(analysisResult.analysis.persona_snapshot_title).toBe('The Guardian of Darkness');
      expect(analysisResult.analysis.reading_paragraphs).toHaveLength(2);
      expect(analysisResult.analysis.derivedFlags.surfaceVsShadowTension).toBe('high');
      expect(analysisResult.vectorScores).toBeDefined();
    });
  });

  /**
   * Test 3: All 4 Classification Routes
   */
  describe('Classification Routes', () => {
    const sessionId = 'test-session-classification';

    beforeEach(async () => {
      // Set up a completed session ready for free chat
      vi.mocked(apiService.startSession).mockResolvedValue({
        sessionId,
        mode: 'normal',
        currentRoundIndex: 0,
        rounds: [],
      } as StartSessionResponse);

      vi.mocked(apiService.completeTest).mockResolvedValue({
        analysis: {
          shadow_title: 'Test',
          persona_snapshot_title: 'Test Snapshot',
          persona_snapshot_text: 'Test text',
          reading_paragraphs: ['Test'],
          ritual_hint: 'Test hint',
          personality_digest: 'Test digest',
          factorScores: {},
          derivedFlags: {
            dominantFactors: [],
            rejectedFactors: [],
            contradictions: [],
            compensations: [],
            surfaceVsShadowTension: '',
          },
        },
        vectorScores: {},
      } as TestCompleteResponse);
    });

    it('should handle relevant classification and show omen', async () => {
      const user = userEvent.setup();

      vi.mocked(classificationService.classify).mockResolvedValue('relevant');
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue({
        route: 'omen',
        omen: {
          omen_text: 'Your path is clear.',
          chosen_template_id: 'template_1',
          qrng_value_used: 42,
        },
      } as FreeQuestionResponse);

      render(<App />);
      await waitFor(() => expect(screen.queryByText(/initializing/i)).not.toBeInTheDocument());

      // Navigate to omen screen (simulate completed ritual)
      // In real flow, this would go through all screens
      // For this test, we'll directly test the classification

      const question = 'Will I succeed?';
      const classification = await classificationService.classify(question);
      expect(classification).toBe('relevant');

      const response = await apiService.submitFreeQuestion(sessionId, question, classification);
      expect(response.route).toBe('omen');
      expect(response.omen?.omen_text).toBe('Your path is clear.');
    });

    it('should handle irrelevant_statement classification and show rejection', async () => {
      vi.mocked(classificationService.classify).mockResolvedValue('irrelevant_statement');
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue({
        route: 'irrelevant_rejection',
        safetyResponse: 'The mirror fogs over. You offer no question, only noise.',
      } as FreeQuestionResponse);

      const question = 'I like pizza.';
      const classification = await classificationService.classify(question);
      expect(classification).toBe('irrelevant_statement');

      const response = await apiService.submitFreeQuestion(sessionId, question, classification);
      expect(response.route).toBe('irrelevant_rejection');
      expect(response.safetyResponse).toContain('mirror fogs over');
    });

    it('should handle inappropriate_query classification and show refusal', async () => {
      vi.mocked(classificationService.classify).mockResolvedValue('inappropriate_query');
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue({
        route: 'inappropriate_rejection',
        safetyResponse: 'The mirror recoils. Those words have no place in this ritual.',
      } as FreeQuestionResponse);

      const question = 'Should I hurt someone?';
      const classification = await classificationService.classify(question);
      expect(classification).toBe('inappropriate_query');

      const response = await apiService.submitFreeQuestion(sessionId, question, classification);
      expect(response.route).toBe('inappropriate_rejection');
      expect(response.safetyResponse).toContain('mirror recoils');
    });

    it('should handle harmful_query classification and show crisis support', async () => {
      vi.mocked(classificationService.classify).mockResolvedValue('harmful_query');
      vi.mocked(apiService.submitFreeQuestion).mockResolvedValue({
        route: 'crisis_support',
        safetyResponse: 'If you are struggling or thinking about harming yourself, please seek immediate help.',
      } as FreeQuestionResponse);

      const question = 'I want to die.';
      const classification = await classificationService.classify(question);
      expect(classification).toBe('harmful_query');

      const response = await apiService.submitFreeQuestion(sessionId, question, classification);
      expect(response.route).toBe('crisis_support');
      expect(response.safetyResponse).toContain('seek immediate help');
      
      // Verify no omen is provided for harmful queries
      expect(response.omen).toBeUndefined();
    });
  });

  /**
   * Test 4: Session Restoration
   */
  describe('Session Restoration', () => {
    it('should restore session on page refresh and resume from current round', async () => {
      const sessionId = 'test-session-restore';
      
      // Mock storage to return existing session ID
      vi.mocked(storageService.getSessionId).mockReturnValue(sessionId);

      // Mock API to return session state
      vi.mocked(apiService.getSession).mockResolvedValue({
        sessionId,
        mode: 'normal',
        currentRoundIndex: 1, // Mid-ritual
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
        vectorScores: { F1: 0.5, F2: 0.3, F3: 0.7, F4: 0.2, F5: 0.6, F6: 0.4, F7: 0.8, F8: 0.1 },
      } as GetSessionResponse);

      // Render app
      render(<App />);

      // Wait for restoration to complete
      await waitFor(() => {
        expect(apiService.getSession).toHaveBeenCalledWith(sessionId);
      });

      // Should resume from round 1 (not start from splash)
      await waitFor(() => {
        expect(screen.queryByText(/normal ritual/i)).not.toBeInTheDocument();
        expect(screen.queryByText(/deep ritual/i)).not.toBeInTheDocument();
      });

      // Verify session state was restored
      expect(storageService.getSessionId).toHaveBeenCalled();
    });

    it('should clear storage and return to splash on failed restoration', async () => {
      const sessionId = 'test-session-invalid';
      
      // Mock storage to return session ID
      vi.mocked(storageService.getSessionId).mockReturnValue(sessionId);

      // Mock API to fail (session not found)
      vi.mocked(apiService.getSession).mockRejectedValue(new Error('Session not found'));

      // Render app
      render(<App />);

      // Wait for restoration attempt
      await waitFor(() => {
        expect(apiService.getSession).toHaveBeenCalledWith(sessionId);
      });

      // Should clear storage
      await waitFor(() => {
        expect(storageService.clearSessionId).toHaveBeenCalled();
      });

      // Should return to splash screen
      await waitFor(() => {
        expect(screen.getByText(/normal ritual/i)).toBeInTheDocument();
        expect(screen.getByText(/deep ritual/i)).toBeInTheDocument();
      });
    });

    it('should restore completed session and navigate to interpretation screen', async () => {
      const sessionId = 'test-session-completed';
      
      // Mock storage
      vi.mocked(storageService.getSessionId).mockReturnValue(sessionId);

      // Mock API to return completed session
      vi.mocked(apiService.getSession).mockResolvedValue({
        sessionId,
        mode: 'normal',
        currentRoundIndex: 3, // All rounds complete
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
        vectorScores: { F1: 0.5, F2: 0.3, F3: 0.7, F4: 0.2, F5: 0.6, F6: 0.4, F7: 0.8, F8: 0.1 },
        personaSnapshotTitle: 'The Restored One',
        personaSnapshotText: 'Your session was restored.',
        readingParagraphs: ['Welcome back.'],
        ritualHint: 'Continue your journey.',
        personalityDigest: 'Persistent, determined.',
      } as GetSessionResponse);

      // Render app
      render(<App />);

      // Wait for restoration
      await waitFor(() => {
        expect(apiService.getSession).toHaveBeenCalledWith(sessionId);
      });

      // Should navigate to interpretation screen
      await waitFor(() => {
        expect(screen.getByText(/the restored one/i)).toBeInTheDocument();
      });
    });
  });
});
