/**
 * useAudioJitter Hook
 * 
 * Analyzes audio playback and generates jitter values synchronized with audio amplitude.
 * Creates TV static/glitch effect that responds to witch voice.
 * 
 * Supports both Web Audio API (AudioBufferSourceNode) and Howler.js
 */

import { useEffect, useRef, useState } from 'react';
import type { Howl } from 'howler';

export interface AudioJitterValues {
  x: number;
  y: number;
  opacity: number;
}

export interface UseAudioJitterOptions {
  /** Howler sound instance (preferred for Safari compatibility) */
  howlSound?: Howl | null;
  /** Audio source node to analyze (legacy, for Web Audio API) */
  audioSource?: AudioBufferSourceNode | null;
  /** Audio context (legacy, for Web Audio API) */
  audioContext?: AudioContext | null;
  /** Whether jitter is active */
  isActive: boolean;
  /** Jitter intensity multiplier (0-1) */
  intensity?: number;
}

/**
 * Hook for generating audio-synchronized jitter effect
 * 
 * @param options - Configuration options
 * @returns Jitter values (x, y, opacity)
 */
export const useAudioJitter = ({
  howlSound,
  audioSource,
  audioContext,
  isActive,
  intensity = 0.07,
}: UseAudioJitterOptions): AudioJitterValues => {
  const [jitterValues, setJitterValues] = useState<AudioJitterValues>({
    x: 0,
    y: 0,
    opacity: 0.7,
  });

  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);

  useEffect(() => {
    if (!isActive) {
      // Reset jitter when inactive
      setJitterValues({ x: 0, y: 0, opacity: 0.7 });
      return;
    }

    // Prefer Howler sound if available (Safari compatibility)
    if (howlSound) {
      try {
        // Get Howler's internal audio node for analysis
        // @ts-ignore - Howler internal API
        const howlerNode = howlSound._sounds[0]?._node;
        
        if (!howlerNode) {
          console.warn('[useAudioJitter] Howler node not available yet');
          return;
        }

        // Get or create AudioContext from Howler
        // @ts-ignore - Howler internal API
        const ctx = (window as any).Howler?.ctx || new AudioContext();
        
        // Create analyser node
        const newAnalyser = ctx.createAnalyser();
        newAnalyser.fftSize = 256;
        newAnalyser.smoothingTimeConstant = 0.8;

        // Create media element source from Howler's audio element
        const source = ctx.createMediaElementSource(howlerNode);
        source.connect(newAnalyser);
        newAnalyser.connect(ctx.destination);

        // Create data array for frequency data
        const bufferLength = newAnalyser.frequencyBinCount;
        const newDataArray = new Uint8Array(bufferLength);

        analyserRef.current = newAnalyser;
        dataArrayRef.current = newDataArray;

        console.log('[useAudioJitter] Howler audio analyzer initialized');
      } catch (error) {
        console.error('[useAudioJitter] Failed to initialize Howler analyzer:', error);
        return;
      }
    } 
    // Fallback to Web Audio API (legacy)
    else if (audioSource && audioContext) {
      try {
        // Create analyser node
        const newAnalyser = audioContext.createAnalyser();
        newAnalyser.fftSize = 256;
        newAnalyser.smoothingTimeConstant = 0.8;

        // Connect audio source to analyser
        audioSource.connect(newAnalyser);

        // Create data array for frequency data
        const bufferLength = newAnalyser.frequencyBinCount;
        const newDataArray = new Uint8Array(bufferLength);

        analyserRef.current = newAnalyser;
        dataArrayRef.current = newDataArray;

        console.log('[useAudioJitter] Web Audio API analyzer initialized');
      } catch (error) {
        console.error('[useAudioJitter] Failed to initialize Web Audio analyzer:', error);
        return;
      }
    } else {
      // No audio source available
      return;
    }

    // Animation loop to update jitter based on audio
    const updateJitter = () => {
      if (!analyserRef.current || !dataArrayRef.current) {
        return;
      }

      // Get frequency data
      // @ts-ignore - TypeScript strict mode issue with Uint8Array buffer type
      analyserRef.current.getByteFrequencyData(dataArrayRef.current);

      // Calculate average amplitude (0-255)
      const average = Array.from(dataArrayRef.current).reduce((sum, value) => sum + value, 0) / dataArrayRef.current.length;

      // Normalize to 0-1
      const normalizedAmplitude = average / 255;

      // Apply intensity multiplier
      const adjustedAmplitude = normalizedAmplitude * intensity;

      // Generate jitter values based on amplitude
      // Higher amplitude = more jitter (reduced for subtler effect)
      const maxJitterX = 3; // pixels
      const maxJitterY = 0.1; // pixels
      const minOpacity = 0.65;
      const maxOpacity = 0.8;

      // Add some randomness for TV static effect
      const randomFactorX = (Math.random() - 0.5) * 2;
      const randomFactorY = (Math.random() - 0.5) * 2;

      const jitterX = adjustedAmplitude * maxJitterX * randomFactorX;
      const jitterY = adjustedAmplitude * maxJitterY * randomFactorY;
      const opacity = minOpacity + (adjustedAmplitude * (maxOpacity - minOpacity));

      setJitterValues({
        x: jitterX,
        y: jitterY,
        opacity,
      });

      // Continue animation loop
      animationFrameRef.current = requestAnimationFrame(updateJitter);
    };

    // Start animation loop
    updateJitter();

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (analyserRef.current) {
        analyserRef.current.disconnect();
      }
      console.log('[useAudioJitter] Audio analyzer cleaned up');
    };
  }, [howlSound, audioSource, audioContext, isActive, intensity]);

  return jitterValues;
};
