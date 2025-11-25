/**
 * Property-based tests for useInterpretationAudio hook
 * 
 * Tests the interpretation screen audio logic using fast-check for property-based testing.
 * 
 * **Feature: yorumajo-frontend, Property 17: Interpretation screen plays intro voice**
 * **Feature: yorumajo-frontend, Property 18: Persona snapshot is synthesized at correct speed**
 * **Feature: yorumajo-frontend, Property 19: Snapshot completion unlocks free chat**
 * **Validates: Requirements 4.5, 4.6, 4.7**
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import fc from 'fast-check';
import { useInterpretationAudio } from './useInterpretationAudio';
import { audioService } from '../services/audio.service';
import { ttsService } from '../services/tts.service';
import { useUiStore } from '../stores/uiStore';
import type { GameMode } from '../types/session.types';

// Mock the services and stores
vi.mock('../services/audio.service');
vi.mock('../services/tts.service');
vi.mock('../stores/uiStore');

describe('useInterpretationAudio - Property Tests', () => {
  // Mock functions
  let mockUnlockFreeChat: ReturnType<typeof vi.fn>;
  let mockPlayVoice: ReturnType<typeof vi.fn>;
  let mockSetVoiceDucking: ReturnType<typeof vi.fn>;
  let mockStopVoice: ReturnType<typeof vi.fn>;
  let mockIsInitialized: ReturnType<typeof vi.fn>;
  let mockIsConfigured: ReturnType<typeof vi.fn>;
  let mockSynthesize: ReturnType<typeof vi.fn>;
  let mockGetAudioContext: ReturnType<typeof vi.fn>;

  // Mock AudioContext
  let mockAudioContext: any;
  let mockAudioBuffer: any;
  let mockBufferSource: any;

  beforeEach(() => {
    // Reset all mocks
    vi.clearAllMocks();

    // Create mock functions
    mockUnlockFreeChat = vi.fn();
    mockPlayVoice = vi.fn();
    mockSetVoiceDucking = vi.fn();
    mockStopVoice = vi.fn();
    mockIsInitialized = vi.fn().mockReturnValue(true);
    mockIsConfigured = vi.fn().mockReturnValue(true);
    mockSynthesize = vi.fn();
    mockGetAudioContext = vi.fn();

    // Mock AudioBuffer
    mockAudioBuffer = {
      duration: 5.0,
      numberOfChannels: 1,
      sampleRate: 44100,
      length: 220500,
    };

    // Mock BufferSource
    mockBufferSource = {
      buffer: null,
      connect: vi.fn(),
      start: vi.fn(),
      onended: null,
    };

    // Mock AudioContext
    mockAudioContext = {
      createBufferSource: vi.fn().mockReturnValue(mockBufferSource),
      destination: {},
    };

    // Mock useUiStore
    vi.mocked(useUiStore).mockReturnValue({
      currentScreen: 'interpretation',
      isLoading: false,
      error: null,
      currentPhase: 'fear',
      selectedCards: [],
      lockedCards: [],
      isFreeChatUnlocked: false,
      navigateToScreen: vi.fn(),
      setLoading: vi.fn(),
      setError: vi.fn(),
      setPhase: vi.fn(),
      updateCardState: vi.fn(),
      addSelectedCard: vi.fn(),
      addLockedCard: vi.fn(),
      lockAllCards: vi.fn(),
      resetRoundState: vi.fn(),
      unlockFreeChat: mockUnlockFreeChat,
      resetUiState: vi.fn(),
    });

    // Mock audioService
    vi.mocked(audioService.isInitialized).mockImplementation(mockIsInitialized);
    vi.mocked(audioService.playVoice).mockImplementation(mockPlayVoice);
    vi.mocked(audioService.setVoiceDucking).mockImplementation(mockSetVoiceDucking);
    vi.mocked(audioService.stopVoice).mockImplementation(mockStopVoice);

    // Mock ttsService
    vi.mocked(ttsService.isConfigured).mockImplementation(mockIsConfigured);
    vi.mocked(ttsService.synthesize).mockImplementation(mockSynthesize);
    vi.mocked(ttsService.getAudioContext).mockImplementation(mockGetAudioContext);

    // Set up default TTS synthesis response
    mockSynthesize.mockResolvedValue({
      audioBuffer: mockAudioBuffer,
      duration: 5.0,
    });

    mockGetAudioContext.mockReturnValue(mockAudioContext);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Property 17: Interpretation screen plays intro voice
   * 
   * For any mode (normal or deep), when the interpretation screen loads with autoPlay enabled,
   * the hook should play the appropriate interpret intro voice clip.
   */
  it('Property 17: Interpretation screen plays intro voice', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate random mode
        fc.constantFrom('normal' as GameMode, 'deep' as GameMode),
        // Generate random persona snapshot text
        fc.string({ minLength: 10, maxLength: 200 }),
        async (mode, snapshotText) => {
          // Render the hook with autoPlay enabled
          renderHook(() =>
            useInterpretationAudio({
              mode,
              personaSnapshotText: snapshotText,
              autoPlay: true,
            })
          );

          // Wait for intro voice to be played
          await waitFor(() => {
            expect(mockPlayVoice).toHaveBeenCalled();
          });

          // Verify the voice clip path contains the correct base path
          const voiceClipPath = mockPlayVoice.mock.calls[0][0];
          expect(voiceClipPath).toContain('/assets/audio/voice/');
          expect(voiceClipPath).toContain('interpret_intro_');

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 18: Persona snapshot is synthesized at correct speed
   * 
   * For any persona snapshot text, when synthesizing the voice,
   * the TTS service should be called with a speed multiplier of 1.35 (1.3-1.4× range).
   */
  it('Property 18: Persona snapshot is synthesized at correct speed', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate random mode
        fc.constantFrom('normal' as GameMode, 'deep' as GameMode),
        // Generate random persona snapshot text
        fc.string({ minLength: 10, maxLength: 200 }),
        async (mode, snapshotText) => {
          // Render the hook with autoPlay disabled (we'll manually trigger)
          const { result } = renderHook(() =>
            useInterpretationAudio({
              mode,
              personaSnapshotText: snapshotText,
              autoPlay: false,
            })
          );

          // Manually trigger snapshot voice playback
          await result.current.playSnapshotVoice();

          // Wait for TTS synthesis to be called
          await waitFor(() => {
            expect(mockSynthesize).toHaveBeenCalled();
          });

          // Verify TTS was called with correct text and speed multiplier
          expect(mockSynthesize).toHaveBeenCalledWith(
            snapshotText,
            expect.objectContaining({
              speedMultiplier: 1.35,
            })
          );

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Property 19: Snapshot completion unlocks free chat
   * 
   * For any persona snapshot playback, when the audio finishes playing,
   * the free chat should be unlocked.
   */
  it('Property 19: Snapshot completion unlocks free chat', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate random mode
        fc.constantFrom('normal' as GameMode, 'deep' as GameMode),
        // Generate random persona snapshot text
        fc.string({ minLength: 10, maxLength: 200 }),
        async (mode, snapshotText) => {
          // Render the hook with autoPlay disabled
          const { result } = renderHook(() =>
            useInterpretationAudio({
              mode,
              personaSnapshotText: snapshotText,
              autoPlay: false,
            })
          );

          // Manually trigger snapshot voice playback
          await result.current.playSnapshotVoice();

          // Wait for audio buffer source to be created
          await waitFor(() => {
            expect(mockAudioContext.createBufferSource).toHaveBeenCalled();
          });

          // Simulate audio playback completion by calling onended
          if (mockBufferSource.onended) {
            mockBufferSource.onended();
          }

          // Wait for free chat to be unlocked
          await waitFor(() => {
            expect(mockUnlockFreeChat).toHaveBeenCalled();
          });

          // Verify ducking was disabled after completion
          expect(mockSetVoiceDucking).toHaveBeenCalledWith(false);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Unit test: Intro voice is played on mount with autoPlay
   */
  it('should play intro voice on mount when autoPlay is true', async () => {
    renderHook(() =>
      useInterpretationAudio({
        mode: 'normal',
        personaSnapshotText: 'Test snapshot text',
        autoPlay: true,
      })
    );

    await waitFor(() => {
      expect(mockPlayVoice).toHaveBeenCalled();
    });
  });

  /**
   * Unit test: Intro voice is NOT played on mount without autoPlay
   */
  it('should not play intro voice on mount when autoPlay is false', async () => {
    renderHook(() =>
      useInterpretationAudio({
        mode: 'normal',
        personaSnapshotText: 'Test snapshot text',
        autoPlay: false,
      })
    );

    // Wait a bit to ensure no voice is played
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(mockPlayVoice).not.toHaveBeenCalled();
  });

  /**
   * Unit test: Snapshot voice enables BGM ducking
   */
  it('should enable BGM ducking when playing snapshot voice', async () => {
    const { result } = renderHook(() =>
      useInterpretationAudio({
        mode: 'normal',
        personaSnapshotText: 'Test snapshot text',
        autoPlay: false,
      })
    );

    await result.current.playSnapshotVoice();

    await waitFor(() => {
      expect(mockSetVoiceDucking).toHaveBeenCalledWith(true);
    });
  });

  /**
   * Unit test: Free chat unlocks even if TTS fails
   */
  it('should unlock free chat even if TTS synthesis fails', async () => {
    // Mock TTS to throw error
    mockSynthesize.mockRejectedValueOnce(new Error('TTS synthesis failed'));

    const { result } = renderHook(() =>
      useInterpretationAudio({
        mode: 'normal',
        personaSnapshotText: 'Test snapshot text',
        autoPlay: false,
      })
    );

    await result.current.playSnapshotVoice();

    // Wait for error handling
    await waitFor(() => {
      expect(mockUnlockFreeChat).toHaveBeenCalled();
    });

    // Verify ducking was disabled
    expect(mockSetVoiceDucking).toHaveBeenCalledWith(false);
  });

  /**
   * Unit test: Free chat unlocks immediately if TTS not configured
   */
  it('should unlock free chat immediately if TTS is not configured', async () => {
    // Mock TTS as not configured
    mockIsConfigured.mockReturnValue(false);

    const { result } = renderHook(() =>
      useInterpretationAudio({
        mode: 'normal',
        personaSnapshotText: 'Test snapshot text',
        autoPlay: false,
      })
    );

    await result.current.playSnapshotVoice();

    // Verify free chat was unlocked immediately
    expect(mockUnlockFreeChat).toHaveBeenCalled();

    // Verify TTS was NOT called
    expect(mockSynthesize).not.toHaveBeenCalled();
  });

  /**
   * Unit test: stopAllVoice stops voice and disables ducking
   */
  it('should stop voice and disable ducking when stopAllVoice is called', () => {
    const { result } = renderHook(() =>
      useInterpretationAudio({
        mode: 'normal',
        personaSnapshotText: 'Test snapshot text',
        autoPlay: false,
      })
    );

    result.current.stopAllVoice();

    expect(mockStopVoice).toHaveBeenCalled();
    expect(mockSetVoiceDucking).toHaveBeenCalledWith(false);
  });
});
