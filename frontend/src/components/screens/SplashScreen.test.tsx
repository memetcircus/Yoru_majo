/**
 * SplashScreen Property-Based Tests
 * 
 * Tests correctness properties for mode selection and screen transitions
 * 
 * Requirements: 1.2, 1.3, 1.4, 1.5
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fc from 'fast-check';
import { SplashScreen } from './SplashScreen';
import { apiService } from '../../services/api.service';
import { audioService } from '../../services/audio.service';
import { useSessionStore } from '../../stores/sessionStore';
import { useUiStore } from '../../stores/uiStore';
import { useAudioStore } from '../../stores/audioStore';
import type { GameMode } from '../../types/session.types';

// Mock services
vi.mock('../../services/api.service');
vi.mock('../../services/audio.service');
vi.mock('../../services/storage.service');

describe('SplashScreen Property-Based Tests', () => {
  beforeEach(() => {
    // Reset stores
    useSessionStore.getState().clearSession();
    useUiStore.getState().resetUiState();
    useAudioStore.getState().resetAudioState();

    // Mock audio service
    vi.mocked(audioService.isInitialized).mockReturnValue(true);
    vi.mocked(audioService.initialize).mockResolvedValue(undefined);
    vi.mocked(audioService.playBgm).mockReturnValue(undefined);
    vi.mocked(audioService.playVoice).mockReturnValue(undefined);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  /**
   * Property 1: Mode selection triggers correct API call
   * 
   * **Feature: yorumajo-frontend, Property 1: Mode selection triggers correct API call**
   * **Validates: Requirements 1.2, 1.3**
   * 
   * For any mode selection ("normal" or "deep"), clicking the mode button 
   * should trigger a session start API call with the selected mode parameter.
   */
  it('Property 1: Mode selection triggers correct API call', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom<GameMode>('normal', 'deep'),
        async (mode) => {
          // Reset mocks and stores before each iteration
          vi.clearAllMocks();
          useSessionStore.getState().clearSession();
          useUiStore.getState().resetUiState();
          useAudioStore.getState().resetAudioState();

          // Setup: Mock API response
          const mockSessionId = `session-${mode}-${Date.now()}`;
          vi.mocked(apiService.startSession).mockResolvedValue({
            sessionId: mockSessionId,
            mode,
            currentRoundIndex: 0,
            deckId: 'A',
            cardIds: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
          });

          // Render component
          const { unmount } = render(<SplashScreen />);

          // Find and click the appropriate mode button
          const buttonText = mode === 'normal' ? 'Normal Ritual' : 'Deep Ritual';
          const button = screen.getByRole('button', { name: new RegExp(buttonText, 'i') });

          // Act: Click the button
          await userEvent.click(button);

          // Wait for API call with longer timeout
          await waitFor(
            () => {
              expect(apiService.startSession).toHaveBeenCalledWith(mode);
            },
            { timeout: 3000 }
          );

          // Verify: API was called exactly once with correct mode
          expect(apiService.startSession).toHaveBeenCalledTimes(1);
          expect(apiService.startSession).toHaveBeenCalledWith(mode);

          // Cleanup
          unmount();
        }
      ),
      { numRuns: 10, timeout: 10000 }
    );
  });

  /**
   * Property 2: Mode selection transitions to mirror round
   * 
   * **Feature: yorumajo-frontend, Property 2: Mode selection transitions to mirror round**
   * **Validates: Requirements 1.4**
   * 
   * For any successful mode selection, the application should transition 
   * from splash screen to mirror round screen.
   */
  it('Property 2: Mode selection transitions to mirror round', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom<GameMode>('normal', 'deep'),
        async (mode) => {
          // Reset mocks and stores before each iteration
          vi.clearAllMocks();
          useSessionStore.getState().clearSession();
          useUiStore.getState().resetUiState();
          useAudioStore.getState().resetAudioState();

          // Setup: Mock API response
          const mockSessionId = `session-${mode}-${Date.now()}`;
          vi.mocked(apiService.startSession).mockResolvedValue({
            sessionId: mockSessionId,
            mode,
            currentRoundIndex: 0,
            deckId: 'A',
            cardIds: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
          });

          // Render component
          const { unmount } = render(<SplashScreen />);

          // Get initial screen state
          const initialScreen = useUiStore.getState().currentScreen;
          expect(initialScreen).toBe('splash');

          // Find and click the appropriate mode button
          const buttonText = mode === 'normal' ? 'Normal Ritual' : 'Deep Ritual';
          const button = screen.getByRole('button', { name: new RegExp(buttonText, 'i') });

          // Act: Click the button
          await userEvent.click(button);

          // Wait for navigation with longer timeout
          await waitFor(
            () => {
              const currentScreen = useUiStore.getState().currentScreen;
              expect(currentScreen).toBe('mirror_round');
            },
            { timeout: 3000 }
          );

          // Verify: Screen transitioned to mirror_round
          const finalScreen = useUiStore.getState().currentScreen;
          expect(finalScreen).toBe('mirror_round');
          expect(finalScreen).not.toBe(initialScreen);

          // Cleanup
          unmount();
        }
      ),
      { numRuns: 10, timeout: 10000 }
    );
  });

  /**
   * Property 3: Splash screen plays audio on load
   * 
   * **Feature: yorumajo-frontend, Property 3: Splash screen plays audio on load**
   * **Validates: Requirements 1.5**
   * 
   * For any splash screen load, the audio system should play background music 
   * from the menu pool and a random entrance voice clip.
   */
  it('Property 3: Splash screen plays audio on load', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 1, max: 10 }), // Arbitrary number of renders
        async (renderCount) => {
          // Track audio calls across multiple renders
          const bgmCalls: string[] = [];
          const voiceCalls: string[] = [];

          vi.mocked(audioService.playBgm).mockImplementation((trackId) => {
            bgmCalls.push(trackId);
          });

          vi.mocked(audioService.playVoice).mockImplementation((clipPath) => {
            voiceCalls.push(clipPath);
          });

          // Render the component multiple times
          for (let i = 0; i < renderCount; i++) {
            const { unmount } = render(<SplashScreen />);

            // Wait for audio to be triggered
            await waitFor(() => {
              expect(audioService.playBgm).toHaveBeenCalled();
            });

            unmount();
          }

          // Verify: BGM was played on each render
          expect(bgmCalls.length).toBe(renderCount);
          
          // Verify: All BGM calls used the main loop track
          bgmCalls.forEach(trackId => {
            expect(trackId).toContain('bg_music_yoromajo_main_loop');
          });

          // Verify: Voice was played on each render
          expect(voiceCalls.length).toBe(renderCount);

          // Verify: All voice calls used entrance clips
          voiceCalls.forEach(clipPath => {
            expect(clipPath).toMatch(/voice\/normal\/ym_entrance_\d{2}\.mp3/);
          });

          // Verify: Voice clips are in valid range (01-06)
          voiceCalls.forEach(clipPath => {
            const match = clipPath.match(/ym_entrance_(\d{2})\.mp3/);
            expect(match).toBeTruthy();
            if (match) {
              const clipNumber = parseInt(match[1], 10);
              expect(clipNumber).toBeGreaterThanOrEqual(1);
              expect(clipNumber).toBeLessThanOrEqual(6);
            }
          });
        }
      ),
      { numRuns: 10 }
    );
  });

  /**
   * Additional test: Verify session data is stored correctly
   */
  it('stores session data after successful mode selection', async () => {
    const mode: GameMode = 'normal';
    const mockSessionId = 'test-session-123';

    vi.mocked(apiService.startSession).mockResolvedValue({
      sessionId: mockSessionId,
      mode,
      currentRoundIndex: 0,
      deckId: 'A',
      cardIds: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'],
    });

    render(<SplashScreen />);

    const button = screen.getByRole('button', { name: /Normal Ritual/i });
    await userEvent.click(button);

    await waitFor(() => {
      const sessionState = useSessionStore.getState();
      expect(sessionState.sessionId).toBe(mockSessionId);
      expect(sessionState.mode).toBe(mode);
      expect(sessionState.currentRoundIndex).toBe(0);
    });
  });

  /**
   * Additional test: Verify error handling
   */
  it('displays error message when API call fails', async () => {
    const errorMessage = 'Network error';
    vi.mocked(apiService.startSession).mockRejectedValue(new Error(errorMessage));

    render(<SplashScreen />);

    const button = screen.getByRole('button', { name: /Normal Ritual/i });
    await userEvent.click(button);

    await waitFor(() => {
      const uiState = useUiStore.getState();
      expect(uiState.error).toBeTruthy();
    });
  });

  /**
   * Additional test: Verify buttons are disabled during selection
   */
  it('disables buttons during mode selection', async () => {
    vi.mocked(apiService.startSession).mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<SplashScreen />);

    const normalButton = screen.getByRole('button', { name: /Normal Ritual/i });
    const deepButton = screen.getByRole('button', { name: /Deep Ritual/i });

    // Click normal button
    await userEvent.click(normalButton);

    // Both buttons should be disabled
    expect(normalButton).toBeDisabled();
    expect(deepButton).toBeDisabled();
  });
});
