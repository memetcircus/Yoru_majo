/**
 * TTS Service - ElevenLabs Integration
 * 
 * Handles text-to-speech synthesis using ElevenLabs API.
 * Supports speed adjustment for persona snapshot reading.
 * 
 * Requirements: 4.6
 */

import type { TtsOptions } from '../types/audio.types';

/**
 * TTS synthesis result
 */
export interface TtsSynthesisResult {
  audioBuffer: AudioBuffer;
  duration: number;
}

/**
 * TTS Service for ElevenLabs integration
 */
export class TtsService {
  private apiKey: string;
  private audioContext: AudioContext;
  
  // Default voice settings for Yoru Majo witch persona
  private readonly DEFAULT_VOICE_ID = 'ixQOoVafsRhqxWCg2Wc8';
  private readonly DEFAULT_MODEL = 'eleven_v3';
  private readonly DEFAULT_STABILITY = 0.5;
  private readonly DEFAULT_SIMILARITY_BOOST = 0.8;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || import.meta.env.VITE_ELEVENLABS_API_KEY || '';
    
    if (!this.apiKey) {
      console.warn('TtsService: No ElevenLabs API key provided. TTS will not work.');
    }
    
    // Initialize AudioContext for playback rate adjustment
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }

  /**
   * Synthesize text to speech using ElevenLabs API
   * 
   * @param text - Text to synthesize
   * @param options - TTS options (voice, model, speed, etc.)
   * @returns Promise resolving to audio buffer and duration
   * @throws Error if synthesis fails
   */
  async synthesize(text: string, options: TtsOptions = {}): Promise<TtsSynthesisResult> {
    // ============================================================
    // PRODUCTION MODE - ElevenLabs API
    // ============================================================
    
    if (!this.apiKey) {
      throw new Error('TtsService: No API key configured');
    }

    if (!text || text.trim().length === 0) {
      throw new Error('TtsService: Cannot synthesize empty text');
    }

    const {
      voiceId = this.DEFAULT_VOICE_ID,
      model = this.DEFAULT_MODEL,
      speedMultiplier = 1.0,
      stability = this.DEFAULT_STABILITY,
      similarityBoost = this.DEFAULT_SIMILARITY_BOOST,
    } = options;

    try {
      console.log('[TtsService] Synthesizing with ElevenLabs API...');
      console.log('[TtsService] Text:', text);
      
      // Call ElevenLabs API
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'xi-api-key': this.apiKey,
          },
          body: JSON.stringify({
            text: text.trim(),
            model_id: model,
            voice_settings: {
              stability,
              similarity_boost: similarityBoost,
              style: 0.0,
              use_speaker_boost: true,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
      }

      // Get audio data as blob
      const audioBlob = await response.blob();
      const arrayBuffer = await audioBlob.arrayBuffer();

      // Decode audio data
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

      console.log('[TtsService] Synthesis complete, duration:', audioBuffer.duration.toFixed(2), 's');
      
      return {
        audioBuffer,
        duration: audioBuffer.duration / speedMultiplier,
      };
    } catch (error) {
      console.error('[TtsService] Synthesis failed:', error);
      throw error;
    }

    /* ============================================================
     * PLACEHOLDER MODE - Using pre-recorded audio to save tokens
     * Uncomment this section for development to save API costs
     * ============================================================
     
    console.log('[TtsService] Using PLACEHOLDER voice (witch_speaking.mp3)');
    console.log('[TtsService] Text that would be synthesized:', text);
    
    try {
      // Load placeholder audio file
      const response = await fetch('/assets/audio/voice/placeholder/witch_speaking.mp3');
      
      if (!response.ok) {
        throw new Error(`Failed to load placeholder audio: ${response.status}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      
      return {
        audioBuffer,
        duration: audioBuffer.duration,
      };
    } catch (error) {
      console.error('[TtsService] Placeholder audio failed:', error);
      throw error;
    }
    
    ============================================================ */
  }

  /**
   * Adjust playback speed of audio buffer using Web Audio API
   * 
   * This creates a new audio buffer with adjusted speed by resampling.
   * For persona snapshot, we use 1.3-1.4× speed to make it less sluggish.
   * 
   * @param buffer - Original audio buffer
   * @param rate - Speed multiplier (e.g., 1.35 for 35% faster)
   * @returns Promise resolving to speed-adjusted audio buffer
   */
  // Unused - kept for future use if needed
  // @ts-ignore - Intentionally unused, kept for future use
  private async _adjustSpeed(buffer: AudioBuffer, rate: number): Promise<AudioBuffer> {
    // Calculate new sample count
    const newLength = Math.floor(buffer.length / rate);

    // Create offline context for processing
    const offlineContext = new OfflineAudioContext(
      buffer.numberOfChannels,
      newLength,
      buffer.sampleRate
    );

    // Create buffer source
    const source = offlineContext.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;

    // Connect and render
    source.connect(offlineContext.destination);
    source.start(0);

    // Render the adjusted audio
    const adjustedBuffer = await offlineContext.startRendering();
    
    return adjustedBuffer;
  }

  /**
   * Check if TTS service is configured and ready
   */
  isConfigured(): boolean {
    return this.apiKey.length > 0;
  }

  /**
   * Get audio context (useful for integration with audio service)
   */
  getAudioContext(): AudioContext {
    return this.audioContext;
  }
}

// Export singleton instance
export const ttsService = new TtsService();
