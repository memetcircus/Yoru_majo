/**
 * TTS Service Tests
 * 
 * Tests for ElevenLabs TTS integration including property-based tests
 * for speed adjustment.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fc from 'fast-check';
import { TtsService } from './tts.service';

// Helper to create mock blob with arrayBuffer method
function createMockBlob(arrayBuffer: ArrayBuffer) {
  return {
    arrayBuffer: async () => arrayBuffer,
  };
}

describe('TtsService', () => {
  let ttsService: TtsService;
  let mockFetch: any;
  let originalFetch: typeof global.fetch;

  beforeEach(() => {
    // Save original fetch
    originalFetch = global.fetch;
    
    // Mock fetch for API calls
    mockFetch = vi.fn();
    global.fetch = mockFetch;

    // Create service instance with test API key
    ttsService = new TtsService('test-api-key');
  });

  afterEach(() => {
    // Restore original fetch
    global.fetch = originalFetch;
    vi.clearAllMocks();
  });

  describe('Configuration', () => {
    it('should be configured when API key is provided', () => {
      expect(ttsService.isConfigured()).toBe(true);
    });

    it('should not be configured when no API key is provided', () => {
      const unconfiguredService = new TtsService('');
      expect(unconfiguredService.isConfigured()).toBe(false);
    });

    it('should provide audio context', () => {
      const context = ttsService.getAudioContext();
      expect(context).toBeInstanceOf(AudioContext);
    });
  });

  describe('Synthesis', () => {
    it('should throw error when not configured', async () => {
      const unconfiguredService = new TtsService('');
      await expect(
        unconfiguredService.synthesize('test text')
      ).rejects.toThrow('No API key configured');
    });

    it('should throw error for empty text', async () => {
      await expect(
        ttsService.synthesize('')
      ).rejects.toThrow('Cannot synthesize empty text');
    });

    it('should throw error for whitespace-only text', async () => {
      await expect(
        ttsService.synthesize('   ')
      ).rejects.toThrow('Cannot synthesize empty text');
    });

    it('should call ElevenLabs API with correct parameters', async () => {
      // Mock successful API response
      const mockAudioData = new ArrayBuffer(1024);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        blob: async () => createMockBlob(mockAudioData),
      });

      // Mock AudioContext.decodeAudioData
      const mockAudioBuffer = {
        duration: 2.5,
        length: 44100 * 2.5,
        numberOfChannels: 1,
        sampleRate: 44100,
      } as AudioBuffer;

      vi.spyOn(ttsService.getAudioContext(), 'decodeAudioData').mockResolvedValueOnce(
        mockAudioBuffer
      );

      const text = 'Test synthesis text';
      await ttsService.synthesize(text);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('api.elevenlabs.io/v1/text-to-speech'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'xi-api-key': 'test-api-key',
          }),
          body: expect.stringContaining(text),
        })
      );
    });

    it('should handle API errors gracefully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: async () => 'Unauthorized',
      });

      await expect(
        ttsService.synthesize('test text')
      ).rejects.toThrow('ElevenLabs API error');
    });
  });

  describe('Speed Adjustment', () => {
    /**
     * **Feature: yorumajo-frontend, Property 18: Persona snapshot is synthesized at correct speed**
     * 
     * For any persona snapshot text, when synthesized with a speed multiplier between 1.3-1.4×,
     * the resulting audio buffer should have a duration approximately equal to the original
     * duration divided by the speed multiplier.
     * 
     * **Validates: Requirements 4.6**
     */
    it('Property 18: Persona snapshot is synthesized at correct speed', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate random text (persona snapshot style)
          fc.string({ minLength: 50, maxLength: 200 }),
          // Generate speed multiplier in the 1.3-1.4 range
          fc.double({ min: 1.3, max: 1.4, noNaN: true }),
          async (text, speedMultiplier) => {
            // Skip empty or whitespace-only strings
            if (!text || text.trim().length === 0) {
              return true;
            }

            // Mock successful API response
            const mockAudioData = new ArrayBuffer(1024);
            mockFetch.mockResolvedValueOnce({
              ok: true,
              blob: async () => createMockBlob(mockAudioData),
            });

            // Create mock audio buffer with known duration
            const originalDuration = 5.0; // 5 seconds
            const mockOriginalBuffer = {
              duration: originalDuration,
              length: 44100 * originalDuration,
              numberOfChannels: 1,
              sampleRate: 44100,
              getChannelData: () => new Float32Array(44100 * originalDuration),
            } as AudioBuffer;

            // Mock decodeAudioData to return original buffer
            vi.spyOn(ttsService.getAudioContext(), 'decodeAudioData').mockResolvedValueOnce(
              mockOriginalBuffer
            );

            // Mock OfflineAudioContext for speed adjustment
            const expectedAdjustedDuration = originalDuration / speedMultiplier;
            const mockAdjustedBuffer = {
              duration: expectedAdjustedDuration,
              length: Math.floor((44100 * originalDuration) / speedMultiplier),
              numberOfChannels: 1,
              sampleRate: 44100,
            } as AudioBuffer;

            // Mock OfflineAudioContext.startRendering
            const mockOfflineContext = {
              createBufferSource: () => ({
                buffer: null,
                playbackRate: { value: 1.0 },
                connect: vi.fn(),
                start: vi.fn(),
              }),
              destination: {},
              startRendering: vi.fn().mockResolvedValueOnce(mockAdjustedBuffer),
            };

            // Mock OfflineAudioContext constructor
            const OriginalOfflineAudioContext = global.OfflineAudioContext;
            (global as any).OfflineAudioContext = vi.fn(() => mockOfflineContext);

            try {
              // Synthesize with speed multiplier
              const result = await ttsService.synthesize(text, { speedMultiplier });

              // Verify the duration is adjusted correctly (within 5% tolerance for rounding)
              const expectedDuration = originalDuration / speedMultiplier;
              const tolerance = expectedDuration * 0.05;
              
              expect(result.duration).toBeGreaterThanOrEqual(expectedDuration - tolerance);
              expect(result.duration).toBeLessThanOrEqual(expectedDuration + tolerance);
              
              // Verify audio buffer is returned
              expect(result.audioBuffer).toBeDefined();
              
              return true;
            } finally {
              // Restore OfflineAudioContext
              global.OfflineAudioContext = OriginalOfflineAudioContext;
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should not adjust speed when multiplier is 1.0', async () => {
      // Mock successful API response
      const mockAudioData = new ArrayBuffer(1024);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        blob: async () => createMockBlob(mockAudioData),
      });

      const originalDuration = 3.0;
      const mockAudioBuffer = {
        duration: originalDuration,
        length: 44100 * originalDuration,
        numberOfChannels: 1,
        sampleRate: 44100,
      } as AudioBuffer;

      vi.spyOn(ttsService.getAudioContext(), 'decodeAudioData').mockResolvedValueOnce(
        mockAudioBuffer
      );

      const result = await ttsService.synthesize('test text', { speedMultiplier: 1.0 });

      // Duration should remain unchanged
      expect(result.duration).toBe(originalDuration);
    });

    it('should handle speed adjustment for various multipliers', async () => {
      const testCases = [
        { multiplier: 1.3, expectedRatio: 1.3 },
        { multiplier: 1.35, expectedRatio: 1.35 },
        { multiplier: 1.4, expectedRatio: 1.4 },
        { multiplier: 0.8, expectedRatio: 0.8 }, // Slower
        { multiplier: 2.0, expectedRatio: 2.0 }, // Much faster
      ];

      for (const testCase of testCases) {
        // Mock successful API response
        const mockAudioData = new ArrayBuffer(1024);
        mockFetch.mockResolvedValueOnce({
          ok: true,
          blob: async () => createMockBlob(mockAudioData),
        });

        const originalDuration = 4.0;
        const mockOriginalBuffer = {
          duration: originalDuration,
          length: 44100 * originalDuration,
          numberOfChannels: 1,
          sampleRate: 44100,
          getChannelData: () => new Float32Array(44100 * originalDuration),
        } as AudioBuffer;

        vi.spyOn(ttsService.getAudioContext(), 'decodeAudioData').mockResolvedValueOnce(
          mockOriginalBuffer
        );

        const expectedDuration = originalDuration / testCase.multiplier;
        const mockAdjustedBuffer = {
          duration: expectedDuration,
          length: Math.floor((44100 * originalDuration) / testCase.multiplier),
          numberOfChannels: 1,
          sampleRate: 44100,
        } as AudioBuffer;

        const mockOfflineContext = {
          createBufferSource: () => ({
            buffer: null,
            playbackRate: { value: 1.0 },
            connect: vi.fn(),
            start: vi.fn(),
          }),
          destination: {},
          startRendering: vi.fn().mockResolvedValueOnce(mockAdjustedBuffer),
        };

        const OriginalOfflineAudioContext = global.OfflineAudioContext;
        (global as any).OfflineAudioContext = vi.fn(() => mockOfflineContext);

        try {
          const result = await ttsService.synthesize('test text', {
            speedMultiplier: testCase.multiplier,
          });

          // Verify duration is adjusted correctly (within 5% tolerance)
          const tolerance = expectedDuration * 0.05;
          expect(result.duration).toBeGreaterThanOrEqual(expectedDuration - tolerance);
          expect(result.duration).toBeLessThanOrEqual(expectedDuration + tolerance);
        } finally {
          global.OfflineAudioContext = OriginalOfflineAudioContext;
        }
      }
    });
  });

  describe('Custom Options', () => {
    it('should use custom voice ID when provided', async () => {
      const mockAudioData = new ArrayBuffer(1024);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        blob: async () => createMockBlob(mockAudioData),
      });

      const mockAudioBuffer = {
        duration: 2.0,
        length: 44100 * 2.0,
        numberOfChannels: 1,
        sampleRate: 44100,
      } as AudioBuffer;

      vi.spyOn(ttsService.getAudioContext(), 'decodeAudioData').mockResolvedValueOnce(
        mockAudioBuffer
      );

      const customVoiceId = 'custom-voice-id';
      await ttsService.synthesize('test text', { voiceId: customVoiceId });

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining(customVoiceId),
        expect.any(Object)
      );
    });

    it('should use custom stability and similarity boost', async () => {
      const mockAudioData = new ArrayBuffer(1024);
      mockFetch.mockResolvedValueOnce({
        ok: true,
        blob: async () => createMockBlob(mockAudioData),
      });

      const mockAudioBuffer = {
        duration: 2.0,
        length: 44100 * 2.0,
        numberOfChannels: 1,
        sampleRate: 44100,
      } as AudioBuffer;

      vi.spyOn(ttsService.getAudioContext(), 'decodeAudioData').mockResolvedValueOnce(
        mockAudioBuffer
      );

      await ttsService.synthesize('test text', {
        stability: 0.6,
        similarityBoost: 0.9,
      });

      const callBody = JSON.parse(mockFetch.mock.calls[0][1].body);
      expect(callBody.voice_settings.stability).toBe(0.6);
      expect(callBody.voice_settings.similarity_boost).toBe(0.9);
    });
  });
});
