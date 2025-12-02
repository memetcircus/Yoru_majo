/**
 * useFakeJitter Hook
 * 
 * Generates random jitter values when active (witch is speaking).
 * Creates TV static/glitch effect without audio analysis (Safari compatible).
 * 
 * This is a simplified version that doesn't require audio analyzer,
 * avoiding MediaElementSource conflicts with Howler.js on Safari.
 */

import { useEffect, useState, useRef } from 'react';

export interface FakeJitterValues {
  x: number;
  y: number;
  opacity: number;
}

export interface UseFakeJitterOptions {
  /** Whether jitter is active (witch is speaking) */
  isActive: boolean;
  /** Jitter intensity multiplier (0-1) */
  intensity?: number;
  /** Update frequency in ms (lower = more jittery) */
  updateInterval?: number;
  /** Delay before jitter starts (in ms) */
  delayMs?: number;
}

/**
 * Hook for generating fake audio-synchronized jitter effect
 * 
 * @param options - Configuration options
 * @returns Jitter values (x, y, opacity)
 */
export const useFakeJitter = ({
  isActive,
  intensity = 0.6,
  updateInterval = 50, // 50ms = 20fps, smooth but jittery
  delayMs = 0, // No delay by default
}: UseFakeJitterOptions): FakeJitterValues => {
  const [jitterValues, setJitterValues] = useState<FakeJitterValues>({
    x: 0,
    y: 0,
    opacity: 0.75,
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const delayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isActive) {
      // Reset jitter when inactive
      setJitterValues({ x: 0, y: 0, opacity: 0.75 });
      
      // Clear interval and delay timeout
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
        delayTimeoutRef.current = null;
      }
      
      return;
    }

    // Start jitter after delay
    const startJitter = () => {
      intervalRef.current = setInterval(() => {
      // Generate random amplitude (simulating audio peaks)
      // Use sine wave + random for more natural variation
      const time = Date.now() / 1000;
      const sineWave = Math.sin(time * 3) * 0.5 + 0.5; // 0-1
      const randomFactor = Math.random() * 0.5 + 0.5; // 0.5-1
      const amplitude = sineWave * randomFactor * intensity;

      // Jitter parameters (subtle for TV static effect)
      const maxJitterX = 1.5; // pixels (reduced from 3)
      const maxJitterY = 0.05; // pixels (reduced from 0.1)
      const minOpacity = 0.70;
      const maxOpacity = 0.78;

      // Random direction
      const randomFactorX = (Math.random() - 0.5) * 2;
      const randomFactorY = (Math.random() - 0.5) * 2;

      const jitterX = amplitude * maxJitterX * randomFactorX;
      const jitterY = amplitude * maxJitterY * randomFactorY;
      const opacity = minOpacity + (amplitude * (maxOpacity - minOpacity));

      setJitterValues({
        x: jitterX,
        y: jitterY,
        opacity,
      });
    }, updateInterval);
    };

    // Apply delay if specified
    if (delayMs > 0) {
      delayTimeoutRef.current = setTimeout(startJitter, delayMs);
    } else {
      startJitter();
    }

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (delayTimeoutRef.current) {
        clearTimeout(delayTimeoutRef.current);
        delayTimeoutRef.current = null;
      }
    };
  }, [isActive, intensity, updateInterval, delayMs]);

  return jitterValues;
};
