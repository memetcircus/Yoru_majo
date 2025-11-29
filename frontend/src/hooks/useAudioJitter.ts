/**
 * useAudioJitter Hook
 * 
 * Analyzes audio playback and generates jitter values synchronized with audio amplitude.
 * Creates TV static/glitch effect that responds to witch voice.
 */

import { useEffect, useRef, useState } from 'react';

export interface AudioJitterValues {
  x: number;
  y: number;
  opacity: number;
}

export interface UseAudioJitterOptions {
  /** Audio source node to analyze */
  audioSource: AudioBufferSourceNode | null;
  /** Audio context */
  audioContext: AudioContext | null;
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
  const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  useEffect(() => {
    if (!isActive || !audioSource || !audioContext) {
      // Reset jitter when inactive
      setJitterValues({ x: 0, y: 0, opacity: 0.7 });
      return;
    }

    try {
      // Create analyser node
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      // Connect audio source to analyser
      audioSource.connect(analyser);

      // Create data array for frequency data
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(new ArrayBuffer(bufferLength));

      analyserRef.current = analyser;
      dataArrayRef.current = dataArray;

      console.log('[useAudioJitter] Audio analyzer initialized');

      // Animation loop to update jitter based on audio
      const updateJitter = () => {
        if (!analyserRef.current || !dataArrayRef.current) {
          return;
        }

        // Get frequency data
        if (dataArrayRef.current) {
          // @ts-ignore - TypeScript strict mode issue with Uint8Array buffer type
          analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        }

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
    } catch (error) {
      console.error('[useAudioJitter] Failed to initialize audio analyzer:', error);
      return;
    }
  }, [audioSource, audioContext, isActive, intensity]);

  return jitterValues;
};
